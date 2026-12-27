import {
  ConnectionQuality,
  DisconnectReason,
  MediaDeviceFailure,
  Room,
  RoomEvent,
  Track,
  type LocalParticipant,
  type Participant,
  type RemoteTrack,
} from "livekit-client";

const SETTLE_MS = 350;
const EARSHOT_MS = 250;
const RETRY_SECONDS = [2, 4, 8, 15, 30];
const DEVICES_KEY = "cirvo-office-devices";

export type MediaSource = "microphone" | "camera" | "screen_share";
export type DeviceKind = "audioinput" | "videoinput" | "audiooutput";

export interface MediaTicket {
  token: string;
  url: string;
  host: boolean;
}

export interface MeetingPerson {
  id: string;
  name: string;
  local: boolean;
  host: boolean;
  speaking: boolean;
  microphone: boolean;
  weakConnection: boolean;

  hand: number | null;
  mayShareScreen: boolean;
  maySpeak: boolean;
  camera: Track | null;
  screen: Track | null;
}

type MeetingPhase = "off" | "connecting" | "live" | "reconnecting" | "failed";
export type MeetingProblem = "closed" | "other-tab" | "removed" | "unreachable";

export interface MeetingSnapshot {
  phase: MeetingPhase;
  problem: MeetingProblem | null;

  roomId: string | null;
  host: boolean;

  allowed: Record<MediaSource, boolean>;
  on: Record<MediaSource, boolean>;
  busy: Record<MediaSource, boolean>;
  muteAll: boolean;
  sharingAllowed: boolean;
  recording: boolean;

  soundBlocked: boolean;
  people: readonly MeetingPerson[];
}

export type MeetingNotice =
  | { kind: "device"; source: MediaSource; reason: "denied" | "missing" | "busy" | "failed" }
  | { kind: "host-muted" }
  | { kind: "host-stopped-share" };

const NOTHING: Record<MediaSource, boolean> = {
  microphone: false,
  camera: false,
  screen_share: false,
};

const TRACK_SOURCE: Record<MediaSource, Track.Source> = {
  microphone: Track.Source.Microphone,
  camera: Track.Source.Camera,
  screen_share: Track.Source.ScreenShare,
};

function readJson(value: string | null | undefined): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(value || "{}");
    return typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function mayPublish(participant: Participant, source: MediaSource): boolean {
  const { permissions } = participant;
  if (!permissions?.canPublish) return false;
  const { canPublishSources } = permissions;

  return (
    canPublishSources.length === 0 ||
    canPublishSources.includes(Track.sourceToProto(TRACK_SOURCE[source]))
  );
}

function videoOf(participant: Participant, source: Track.Source): Track | null {
  const publication = participant.getTrackPublication(source);
  return publication?.track && !publication.isMuted ? publication.track : null;
}

function describe(participant: Participant, local: boolean): MeetingPerson {
  const hand = participant.attributes.hand;
  return {
    id: participant.identity,
    name: participant.name || participant.identity,
    local,
    host: readJson(participant.metadata).host === true,
    speaking: participant.isSpeaking,
    microphone: participant.isMicrophoneEnabled,
    weakConnection:
      participant.connectionQuality === ConnectionQuality.Poor ||
      participant.connectionQuality === ConnectionQuality.Lost,
    hand: hand ? Number(hand) || 1 : null,
    mayShareScreen: mayPublish(participant, "screen_share"),
    maySpeak: mayPublish(participant, "microphone"),
    camera: videoOf(participant, Track.Source.Camera),
    screen: videoOf(participant, Track.Source.ScreenShare),
  };
}

function numberHands(people: MeetingPerson[]): MeetingPerson[] {
  const raised = people
    .filter((person) => person.hand !== null)
    .sort((a, b) => a.hand! - b.hand!);
  raised.forEach((person, index) => (person.hand = index + 1));
  return people;
}

export class MeetingClient {

  readonly together = new Set<string>();

  private readonly getTicket: (roomId: string | null) => Promise<MediaTicket>;
  private readonly earshot: () => Map<string, number>;
  private readonly listeners = new Set<() => void>();
  private readonly noticeListeners = new Set<(notice: MeetingNotice) => void>();
  private snapshot: MeetingSnapshot = {
    phase: "off",
    problem: null,
    roomId: null,
    host: false,
    allowed: NOTHING,
    on: NOTHING,
    busy: NOTHING,
    muteAll: false,
    sharingAllowed: false,
    recording: false,
    soundBlocked: false,
    people: [],
  };

  private place: { roomId: string | null } | null = null;
  private room: Room | null = null;
  private turn = 0;
  private retries = 0;
  private timer: number | undefined;
  private earshotTimer: number | undefined;
  private audio: HTMLDivElement | null = null;

  private wantsMicrophone = false;
  private readonly switching = new Set<MediaSource>();
  private devices: Partial<Record<DeviceKind, string>> = readJson(
    localStorage.getItem(DEVICES_KEY),
  );

  constructor(
    getTicket: (roomId: string | null) => Promise<MediaTicket>,
    earshot: () => Map<string, number>,
  ) {
    this.getTicket = getTicket;
    this.earshot = earshot;
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): MeetingSnapshot => this.snapshot;

  onNotice(listener: (notice: MeetingNotice) => void): () => void {
    this.noticeListeners.add(listener);
    return () => this.noticeListeners.delete(listener);
  }

  enter(roomId: string | null): void {
    if (this.place?.roomId === roomId) return;
    this.place = { roomId };
    this.retries = 0;

    this.drop();
    this.publish({ phase: "connecting", problem: null });
    this.timer = window.setTimeout(() => void this.join(), SETTLE_MS);
  }

  leave(): void {
    this.place = null;
    this.drop();
    this.publish({ phase: "off", problem: null });
  }

  retry(): void {
    if (!this.place) return;
    this.drop();
    this.publish({ phase: "connecting", problem: null });
    void this.join();
  }

  private drop(): void {
    this.turn++;
    window.clearTimeout(this.timer);
    window.clearInterval(this.earshotTimer);
    this.together.clear();
    this.switching.clear();
    const room = this.room;
    this.room = null;
    this.audio?.remove();
    this.audio = null;
    void room?.disconnect();
  }

  private async join(): Promise<void> {
    if (!this.place) return;
    const { roomId } = this.place;
    const turn = ++this.turn;
    const room = new Room({
      adaptiveStream: true,
      dynacast: true,
      singlePeerConnection: false,
      audioCaptureDefaults: {
        deviceId: this.devices.audioinput,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      videoCaptureDefaults: { deviceId: this.devices.videoinput },
      audioOutput: { deviceId: this.devices.audiooutput },
    });
    try {
      const ticket = await this.getTicket(roomId);
      if (turn !== this.turn) return;
      this.watch(room, turn);
      await room.connect(ticket.url, ticket.token, { autoSubscribe: roomId !== null });
      if (turn !== this.turn) return void room.disconnect();
      this.room = room;
      this.retries = 0;
      this.publish({ phase: "live", problem: null, roomId, host: ticket.host });
      if (roomId === null) {

        room.localParticipant.setTrackSubscriptionPermissions(false, []);
        this.earshotTimer = window.setInterval(() => this.listenNearby(), EARSHOT_MS);
        this.listenNearby();
      }
      if (this.wantsMicrophone && mayPublish(room.localParticipant, "microphone")) {
        await this.switchSource("microphone", true);
      }
    } catch (error) {
      if (turn !== this.turn) return;
      const { status } = (error ?? {}) as { status?: number };
      if (status === 403 || status === 404) this.fail("closed");
      else this.reconnectLater();
    }
  }

  private fail(problem: MeetingProblem): void {
    this.drop();
    this.publish({ phase: "failed", problem });
  }

  private reconnectLater(): void {
    this.drop();
    if (this.retries >= RETRY_SECONDS.length) return this.fail("unreachable");
    this.publish({ phase: "reconnecting", problem: null });
    const seconds = RETRY_SECONDS[this.retries++];
    this.timer = window.setTimeout(() => void this.join(), seconds * 1000);
  }

  private listenNearby(): void {
    const { room } = this;
    if (!room || this.place?.roomId !== null) return;
    const near = this.earshot();
    let changed = false;
    for (const participant of room.remoteParticipants.values()) {
      const distance = near.get(participant.identity);
      const close = distance !== undefined;
      if (close !== this.together.has(participant.identity)) {
        changed = true;
        if (close) this.together.add(participant.identity);
        else this.together.delete(participant.identity);
      }
      for (const publication of participant.audioTrackPublications.values()) {
        if (publication.isDesired !== close) publication.setSubscribed(close);
      }
      if (close) participant.setVolume(Math.max(0.2, 1 - distance / 6));
    }
    for (const id of this.together) {
      if (room.remoteParticipants.has(id)) continue;
      this.together.delete(id);
      changed = true;
    }
    if (!changed) return;
    room.localParticipant.setTrackSubscriptionPermissions(
      false,
      [...this.together].map((participantIdentity) => ({ participantIdentity, allowAll: true })),
    );
    this.publish();
  }

  private watch(room: Room, turn: number): void {
    const update = () => {
      if (this.room === room) this.publish();
    };
    for (const event of [
      RoomEvent.ParticipantConnected,
      RoomEvent.ParticipantDisconnected,
      RoomEvent.ParticipantMetadataChanged,
      RoomEvent.ParticipantAttributesChanged,
      RoomEvent.ParticipantNameChanged,
      RoomEvent.RoomMetadataChanged,
      RoomEvent.RecordingStatusChanged,
      RoomEvent.ActiveSpeakersChanged,
      RoomEvent.ConnectionQualityChanged,
      RoomEvent.TrackPublished,
      RoomEvent.TrackUnpublished,
      RoomEvent.TrackUnmuted,
      RoomEvent.LocalTrackPublished,
      RoomEvent.AudioPlaybackStatusChanged,
    ] as const) {
      room.on(event, update);
    }

    room
      .on(RoomEvent.TrackSubscribed, (track: RemoteTrack) => {
        if (track.kind === Track.Kind.Audio && turn === this.turn) this.play(track);
        update();
      })
      .on(RoomEvent.TrackUnsubscribed, (track: RemoteTrack) => {
        for (const element of track.detach()) element.remove();
        update();
      })
      .on(RoomEvent.LocalTrackUnpublished, () => {
        this.checkTakenAway(room);
        update();
      })
      .on(RoomEvent.TrackMuted, (_publication, participant) => {
        if (participant.isLocal) this.checkTakenAway(room);
        update();
      })
      .on(RoomEvent.ParticipantPermissionsChanged, (_before, participant) => {
        if (participant.isLocal) this.checkTakenAway(room);
        update();
      })
      .on(RoomEvent.Reconnecting, () => {
        if (this.room === room) this.publish({ phase: "reconnecting" });
      })
      .on(RoomEvent.Reconnected, () => {
        if (this.room === room) this.publish({ phase: "live" });
      })
      .on(RoomEvent.Disconnected, (reason) => {
        if (this.room !== room) return;
        if (reason === DisconnectReason.DUPLICATE_IDENTITY) this.fail("other-tab");
        else if (reason === DisconnectReason.PARTICIPANT_REMOVED) this.fail("removed");
        else this.reconnectLater();
      });
  }

  private play(track: RemoteTrack): void {
    if (!this.audio) {
      this.audio = document.createElement("div");
      this.audio.hidden = true;
      document.body.append(this.audio);
    }
    this.audio.append(track.attach());
  }

  private checkTakenAway(room: Room): void {
    if (this.room !== room) return;
    const me = room.localParticipant;
    const { on } = this.snapshot;
    if (on.microphone && !me.isMicrophoneEnabled && !this.switching.has("microphone")) {
      this.wantsMicrophone = false;
      this.notify({ kind: "host-muted" });
    }
    if (on.screen_share && !mayPublish(me, "screen_share")) {
      this.notify({ kind: "host-stopped-share" });
      void me.setScreenShareEnabled(false).catch(() => undefined);
    }
    if (on.camera && !mayPublish(me, "camera")) {
      void me.setCameraEnabled(false).catch(() => undefined);
    }
  }

  async toggle(source: MediaSource): Promise<void> {
    if (this.switching.has(source)) return;
    const next = !this.snapshot.on[source];
    if (source === "microphone") this.wantsMicrophone = next;

    if (!this.room) return this.publish();
    if (next && !this.snapshot.allowed[source]) return;
    await this.switchSource(source, next);
  }

  private async switchSource(source: MediaSource, enabled: boolean): Promise<void> {
    const { room } = this;
    if (!room) return;
    const me = room.localParticipant;
    this.switching.add(source);
    this.publish();
    try {
      if (source === "microphone") await me.setMicrophoneEnabled(enabled);
      else if (source === "camera") await me.setCameraEnabled(enabled);
      else {
        await me.setScreenShareEnabled(enabled, {
          audio: true,
          contentHint: "detail",
          selfBrowserSurface: "exclude",
          surfaceSwitching: "include",
        });
      }
    } catch (error) {
      if (source === "microphone") this.wantsMicrophone = false;
      const failure = MediaDeviceFailure.getFailure(error);
      const denied = failure === MediaDeviceFailure.PermissionDenied;

      if (!(denied && source === "screen_share")) {
        this.notify({
          kind: "device",
          source,
          reason: denied
            ? "denied"
            : failure === MediaDeviceFailure.NotFound
              ? "missing"
              : failure === MediaDeviceFailure.DeviceInUse
                ? "busy"
                : "failed",
        });
      }
    } finally {
      if (this.room === room) {
        this.switching.delete(source);
        this.publish();
      }
    }
  }

  async listDevices(kind: DeviceKind): Promise<{ id: string; label: string }[]> {
    const devices = await Room.getLocalDevices(kind, false).catch(() => []);
    return devices
      .filter((device) => device.deviceId)
      .map((device) => ({ id: device.deviceId, label: device.label }));
  }

  selectedDevice(kind: DeviceKind): string | undefined {
    return this.room?.getActiveDevice(kind) ?? this.devices[kind];
  }

  async selectDevice(kind: DeviceKind, id: string): Promise<void> {
    this.devices = { ...this.devices, [kind]: id };
    localStorage.setItem(DEVICES_KEY, JSON.stringify(this.devices));
    await this.room?.switchActiveDevice(kind, id).catch(() => undefined);
  }

  allowSound(): void {
    void this.room?.startAudio().then(() => this.publish());
  }

  private notify(notice: MeetingNotice): void {
    for (const listener of this.noticeListeners) listener(notice);
  }

  private sourcesOn(me: LocalParticipant): Record<MediaSource, boolean> {
    return {
      microphone: me.isMicrophoneEnabled,
      camera: me.isCameraEnabled,
      screen_share: me.isScreenShareEnabled,
    };
  }

  private publish(patch: Partial<MeetingSnapshot> = {}): void {
    const { room } = this;
    let live: Partial<MeetingSnapshot> = {
      allowed: NOTHING,
      on: { ...NOTHING, microphone: this.wantsMicrophone },
      recording: false,
      soundBlocked: false,
      people: [],
    };
    if (room) {
      const me = room.localParticipant;
      const inRoom = this.place?.roomId !== null;
      const others = [...room.remoteParticipants.values()];
      if (inRoom) {
        this.together.clear();
        for (const other of others) this.together.add(other.identity);
      }
      const controls = readJson(room.metadata);
      live = {
        allowed: {
          microphone: mayPublish(me, "microphone"),
          camera: mayPublish(me, "camera"),
          screen_share: mayPublish(me, "screen_share"),
        },
        on: this.sourcesOn(me),
        recording: room.isRecording,
        muteAll: controls.mute_all === true,

        sharingAllowed: controls.screen_share === true,
        soundBlocked: !room.canPlaybackAudio,
        people: numberHands([
          describe(me, true),
          ...others
            .filter((other) => this.together.has(other.identity))
            .map((other) => describe(other, false)),
        ]),
      };
    }
    const busy = {
      microphone: this.switching.has("microphone"),
      camera: this.switching.has("camera"),
      screen_share: this.switching.has("screen_share"),
    };
    this.snapshot = { ...this.snapshot, ...live, busy, ...patch };
    for (const listener of this.listeners) listener();
  }
}
