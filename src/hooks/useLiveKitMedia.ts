import { useCallback, useEffect, useRef, useState } from "react";
import {
  ConnectionState,
  ParticipantEvent,
  Room,
  RoomEvent,
  Track,
} from "livekit-client";
import { liveOfficeService } from "@/services/workspaces.service";
import { getSavedOrgId } from "@/lib/auth";

interface UseLiveKitMediaOptions {
  workspaceId?: string;
  roomKey?: string | null;
  roomId?: string | null;
  isGuest?: boolean;
}

export function useLiveKitMedia({
  workspaceId,
  roomKey,
  roomId = null,
  isGuest = false,
}: UseLiveKitMediaOptions) {
  const roomRef = useRef<Room | null>(null);
  const [connected, setConnected] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [micSpeaking, setMicSpeaking] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});
  const [remoteScreenStreams, setRemoteScreenStreams] = useState<Record<string, MediaStream>>({});
  const [remoteSpeakingIds, setRemoteSpeakingIds] = useState<string[]>([]);
  const [remoteMicIds, setRemoteMicIds] = useState<string[]>([]);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const syncLocalStreams = useCallback((room: Room) => {
    const local = room.localParticipant;
    const camera = local.getTrackPublication(Track.Source.Camera)?.track;
    const screen = local.getTrackPublication(Track.Source.ScreenShare)?.track;
    setCameraStream(camera?.mediaStreamTrack ? new MediaStream([camera.mediaStreamTrack]) : null);
    setScreenStream(screen?.mediaStreamTrack ? new MediaStream([screen.mediaStreamTrack]) : null);
    setMicOn(local.isMicrophoneEnabled);
    setCameraOn(local.isCameraEnabled);
    setSharing(local.isScreenShareEnabled);
  }, []);

  useEffect(() => {
    if (!roomKey || !workspaceId) {
      setConnected(false);
      setMicOn(false);
      setCameraOn(false);
      setSharing(false);
      setCameraStream(null);
      setScreenStream(null);
      setRemoteStreams({});
      setRemoteScreenStreams({});
      setRemoteSpeakingIds([]);
      setRemoteMicIds([]);
      setMicSpeaking(false);
      return;
    }

    let cancelled = false;
    const room = new Room({ adaptiveStream: true, dynacast: true });
    roomRef.current = room;

    const handleTrackSubscribed = (track: Track, publication: { source: Track.Source }, participant: { identity: string }) => {
      if (track.kind === Track.Kind.Audio) {
        const element = track.attach();
        element.dataset.lkParticipant = participant.identity;
        element.autoplay = true;
        element.setAttribute("playsinline", "");
        document.body.appendChild(element);
        if (publication.source === Track.Source.Microphone) {
          setRemoteMicIds((previous) => previous.includes(participant.identity) ? previous : [...previous, participant.identity]);
        }
        void element.play().catch(() => setMediaError("Click the page once to enable meeting audio."));
        return;
      }
      if (track.kind !== Track.Kind.Video || !track.mediaStreamTrack) return;
      const stream = new MediaStream([track.mediaStreamTrack]);
      if (publication.source === Track.Source.ScreenShare) {
        setRemoteScreenStreams((prev) => ({ ...prev, [participant.identity]: stream }));
      } else {
        setRemoteStreams((prev) => ({ ...prev, [participant.identity]: stream }));
      }
    };

    const handleTrackUnsubscribed = (track: Track, publication: { source: Track.Source }, participant: { identity: string }) => {
      track.detach().forEach((element) => element.remove());
      if (publication.source === Track.Source.Microphone) {
        setRemoteMicIds((previous) => previous.filter((id) => id !== participant.identity));
      }
      if (publication.source === Track.Source.ScreenShare) {
        setRemoteScreenStreams((prev) => {
          const next = { ...prev };
          delete next[participant.identity];
          return next;
        });
      } else if (track.kind === Track.Kind.Video) {
        setRemoteStreams((prev) => {
          const next = { ...prev };
          delete next[participant.identity];
          return next;
        });
      }
    };

    const handleSpeaking = () => setMicSpeaking(room.localParticipant.isSpeaking);
    room
      .on(RoomEvent.TrackSubscribed, handleTrackSubscribed)
      .on(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed)
      .on(RoomEvent.TrackUnpublished, (publication, participant) => {
        const setter = publication.source === Track.Source.ScreenShare
          ? setRemoteScreenStreams
          : publication.source === Track.Source.Camera
            ? setRemoteStreams
            : null;
        setter?.((previous) => {
          const next = { ...previous };
          delete next[participant.identity];
          return next;
        });
      })
      .on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
        setMicSpeaking(speakers.some((speaker) => speaker.identity === room.localParticipant.identity));
        setRemoteSpeakingIds(speakers
          .filter((speaker) => speaker.identity !== room.localParticipant.identity)
          .map((speaker) => speaker.identity));
      })
      .on(RoomEvent.TrackMuted, (publication, participant) => {
        if (publication.source === Track.Source.Microphone) {
          setRemoteMicIds((previous) => previous.filter((id) => id !== participant.identity));
        } else if (publication.source === Track.Source.Camera) {
          setRemoteStreams((previous) => {
            const next = { ...previous };
            delete next[participant.identity];
            return next;
          });
        } else if (publication.source === Track.Source.ScreenShare) {
          setRemoteScreenStreams((previous) => {
            const next = { ...previous };
            delete next[participant.identity];
            return next;
          });
        }
      })
      .on(RoomEvent.TrackUnmuted, (publication, participant) => {
        if (publication.source === Track.Source.Microphone) {
          setRemoteMicIds((previous) => previous.includes(participant.identity) ? previous : [...previous, participant.identity]);
        } else if (publication.track?.mediaStreamTrack && publication.source === Track.Source.Camera) {
          setRemoteStreams((previous) => ({
            ...previous,
            [participant.identity]: new MediaStream([publication.track!.mediaStreamTrack]),
          }));
        } else if (publication.track?.mediaStreamTrack && publication.source === Track.Source.ScreenShare) {
          setRemoteScreenStreams((previous) => ({
            ...previous,
            [participant.identity]: new MediaStream([publication.track!.mediaStreamTrack]),
          }));
        }
      })
      .on(RoomEvent.LocalTrackPublished, () => syncLocalStreams(room))
      .on(RoomEvent.LocalTrackUnpublished, () => syncLocalStreams(room))
      .on(RoomEvent.Reconnected, () => {
        setConnected(true);
        syncLocalStreams(room);
      })
      .on(RoomEvent.Disconnected, () => {
        setConnected(false);
        setCameraStream(null);
        setScreenStream(null);
        setRemoteStreams({});
        setRemoteScreenStreams({});
        setMicSpeaking(false);
        setRemoteSpeakingIds([]);
        setRemoteMicIds([]);
      });

    room.localParticipant.on(ParticipantEvent.IsSpeakingChanged, handleSpeaking);

    const connect = async () => {
      try {
        const orgId = getSavedOrgId();
        const response = isGuest
          ? await liveOfficeService.guestMediaToken(workspaceId)
          : orgId
            ? await liveOfficeService.mediaToken(orgId, workspaceId, roomId)
            : null;
        const token = response?.data?.token;
        const url = response?.data?.url ??
          (response?.data?.livekit_url as string | undefined) ??
          (response?.data?.ws_url as string | undefined);
        if (cancelled) return;
        if (!token || !url) throw new Error("The media token response is missing its URL or token.");
        await room.connect(String(url), String(token), { autoSubscribe: true });
        if (cancelled) {
          await room.disconnect();
          return;
        }
        setMediaError(null);
        setConnected(true);
        syncLocalStreams(room);
      } catch (error) {
        if (!cancelled) {
          setConnected(false);
          setMediaError(error instanceof Error ? error.message : "Unable to connect to the meeting.");
        }
      }
    };
    void connect();

    return () => {
      cancelled = true;
      room.localParticipant.off(ParticipantEvent.IsSpeakingChanged, handleSpeaking);
      document.querySelectorAll("audio[data-lk-participant]").forEach((element) => element.remove());
      void room.disconnect();
      if (roomRef.current === room) roomRef.current = null;
    };
  }, [workspaceId, roomKey, roomId, isGuest, syncLocalStreams]);

  const toggleMic = useCallback(async () => {
    const room = roomRef.current;
    if (room?.state !== ConnectionState.Connected) {
      setMediaError("The meeting is still connecting. Try again in a moment.");
      return;
    }
    const next = !room.localParticipant.isMicrophoneEnabled;
    let playbackBlocked = false;
    try {
      await room.startAudio();
    } catch {
      playbackBlocked = true;
    }
    try {
      await room.localParticipant.setMicrophoneEnabled(next);
      setMicOn(next);
      if (playbackBlocked) {
        setMediaError("Click the page to allow meeting audio playback.");
      } else {
        setMediaError(null);
      }
    } catch (error) {
      setMediaError(error instanceof Error ? error.message : "Could not change microphone state.");
    }
  }, []);

  const toggleCamera = useCallback(async () => {
    const room = roomRef.current;
    if (room?.state !== ConnectionState.Connected) {
      setMediaError("The meeting is still connecting. Try again in a moment.");
      return;
    }
    const next = !room.localParticipant.isCameraEnabled;
    try {
      await room.localParticipant.setCameraEnabled(next);
      syncLocalStreams(room);
      setMediaError(null);
    } catch (error) {
      setMediaError(error instanceof Error ? error.message : "Could not change camera state.");
    }
  }, [syncLocalStreams]);

  const toggleScreenShare = useCallback(async () => {
    const room = roomRef.current;
    if (room?.state !== ConnectionState.Connected) {
      setMediaError("The meeting is still connecting. Try again in a moment.");
      return;
    }
    const next = !room.localParticipant.isScreenShareEnabled;
    try {
      await room.localParticipant.setScreenShareEnabled(next);
      syncLocalStreams(room);
      setMediaError(null);
    } catch (error) {
      setMediaError(error instanceof Error ? error.message : "Could not change screen sharing state.");
    }
  }, [syncLocalStreams]);

  return {
    connected, micOn, cameraOn, sharing, micSpeaking, cameraStream, screenStream,
    remoteStreams, remoteScreenStreams, remoteSpeakingIds, remoteMicIds, mediaError,
    toggleMic, toggleCamera, toggleScreenShare,
  };
}
