import { useCallback, useEffect, useRef, useState } from "react";
import {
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
  isGuest?: boolean;
}

export function useLiveKitMedia({
  workspaceId,
  roomKey,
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
  const [remoteStreams, setRemoteStreams] = useState<
    Record<string, MediaStream>
  >({});

  const syncLocalStreams = useCallback((room: Room) => {
    const local = room.localParticipant;
    const camPub = local.getTrackPublication(Track.Source.Camera);
    const scrPub = local.getTrackPublication(Track.Source.ScreenShare);

    setCameraStream(
      camPub?.track?.mediaStreamTrack
        ? new MediaStream([camPub.track.mediaStreamTrack])
        : null,
    );
    setScreenStream(
      scrPub?.track?.mediaStreamTrack
        ? new MediaStream([scrPub.track.mediaStreamTrack])
        : null,
    );
    setMicOn(local.isMicrophoneEnabled);
    setCameraOn(local.isCameraEnabled);
    setSharing(local.isScreenShareEnabled);
  }, []);

  useEffect(() => {
    if (!roomKey || !workspaceId) return;

    let cancelled = false;
    const room = new Room({ adaptiveStream: true, dynacast: true });
    roomRef.current = room;

    const attachRemoteAudioEl = (track: Track, participantId: string) => {
      if (track.kind === Track.Kind.Audio) {
        const el = track.attach();
        el.dataset.lkParticipant = participantId;
        document.body.appendChild(el);
      }
    };

    const handleLocalSpeaking = () => {
      setMicSpeaking(room.localParticipant.isSpeaking);
    };

    room
      .on(RoomEvent.TrackSubscribed, (track, _pub, participant) => {
        attachRemoteAudioEl(track, participant.identity);
        if (track.kind === Track.Kind.Video && track.mediaStreamTrack) {
          setRemoteStreams((prev) => ({
            ...prev,
            [participant.identity]: new MediaStream([track.mediaStreamTrack]),
          }));
        }
      })
      .on(RoomEvent.TrackUnsubscribed, (track, _pub, participant) => {
        track.detach().forEach((el) => el.remove());
        if (track.kind === Track.Kind.Video) {
          setRemoteStreams((prev) => {
            const next = { ...prev };
            delete next[participant.identity];
            return next;
          });
        }
      })
      .on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
        const localId = room.localParticipant.identity;
        setMicSpeaking(speakers.some((s) => s.identity === localId));
      })
      .on(RoomEvent.LocalTrackPublished, () => syncLocalStreams(room))
      .on(RoomEvent.LocalTrackUnpublished, () => syncLocalStreams(room))
      .on(RoomEvent.Disconnected, () => {
        setConnected(false);
        setCameraStream(null);
        setScreenStream(null);
        setRemoteStreams({});
      });

    room.localParticipant.on(
      ParticipantEvent.IsSpeakingChanged,
      handleLocalSpeaking,
    );

    (async () => {
      const orgId = getSavedOrgId();
      const res = isGuest
        ? await liveOfficeService.guestMediaToken(workspaceId)
        : orgId
          ? await liveOfficeService.mediaToken(orgId, workspaceId)
          : null;

      const token = res?.data?.token;
      const url =
        res?.data?.url ??
        (res?.data?.livekit_url as string | undefined) ??
        (res?.data?.ws_url as string | undefined);

      if (cancelled || !token || !url) return;

      await room.connect(String(url), String(token));
      if (cancelled) {
        await room.disconnect();
        return;
      }
      setConnected(true);
      syncLocalStreams(room);
    })().catch(() => {});

    return () => {
      cancelled = true;
      room.localParticipant.off(
        ParticipantEvent.IsSpeakingChanged,
        handleLocalSpeaking,
      );
      document
        .querySelectorAll("audio[data-lk-participant]")
        .forEach((el) => el.remove());
      void room.disconnect();
      roomRef.current = null;
    };
  }, [workspaceId, roomKey, isGuest, syncLocalStreams]);

  const toggleMic = useCallback(async () => {
    const room = roomRef.current;
    if (!room) return;
    const next = !room.localParticipant.isMicrophoneEnabled;
    await room.localParticipant.setMicrophoneEnabled(next);
    setMicOn(next);
  }, []);

  const toggleCamera = useCallback(async () => {
    const room = roomRef.current;
    if (!room) return;
    const next = !room.localParticipant.isCameraEnabled;
    await room.localParticipant.setCameraEnabled(next);
    syncLocalStreams(room);
  }, [syncLocalStreams]);

  const toggleScreenShare = useCallback(async () => {
    const room = roomRef.current;
    if (!room) return;
    const next = !room.localParticipant.isScreenShareEnabled;
    await room.localParticipant.setScreenShareEnabled(next);
    syncLocalStreams(room);
  }, [syncLocalStreams]);

  return {
    connected,
    micOn,
    cameraOn,
    sharing,
    micSpeaking,
    cameraStream,
    screenStream,
    remoteStreams,
    toggleMic,
    toggleCamera,
    toggleScreenShare,
  };
}