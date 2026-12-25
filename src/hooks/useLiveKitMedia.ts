import { useCallback, useEffect, useRef, useState } from "react";
import { ParticipantEvent, Room, RoomEvent, Track } from "livekit-client";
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
  const shouldConnect = Boolean(workspaceId && roomKey);
  const sessionKey =
    shouldConnect && workspaceId
      ? `${workspaceId}|${roomKey}|${roomId ?? ""}|${isGuest}`
      : null;
  const [connected, setConnected] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [micSpeaking, setMicSpeaking] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});
  const [remoteScreenStreams, setRemoteScreenStreams] = useState<Record<string, MediaStream>>({});

  // Reset connection state when the session changes (render-phase adjust,
  // see https://react.dev/learn/you-might-not-need-an-effect).
  const [prevSessionKey, setPrevSessionKey] = useState(sessionKey);
  if (prevSessionKey !== sessionKey) {
    setPrevSessionKey(sessionKey);
    setConnected(false);
    setMicOn(false);
    setCameraOn(false);
    setSharing(false);
    setMicSpeaking(false);
    setCameraStream(null);
    setScreenStream(null);
    setRemoteStreams({});
    setRemoteScreenStreams({});
  }

  const syncLocalStreams = useCallback((room: Room) => {
    const local = room.localParticipant;
    const camera = local.getTrackPublication(Track.Source.Camera)?.track?.mediaStreamTrack;
    const screen = local.getTrackPublication(Track.Source.ScreenShare)?.track?.mediaStreamTrack;
    setCameraStream(camera ? new MediaStream([camera]) : null);
    setScreenStream(screen ? new MediaStream([screen]) : null);
    setMicOn(local.isMicrophoneEnabled);
    setCameraOn(local.isCameraEnabled);
    setSharing(local.isScreenShareEnabled);
  }, []);

  useEffect(() => {
    if (!sessionKey || !workspaceId) return;

    let cancelled = false;
    const room = new Room({ adaptiveStream: true, dynacast: true });
    roomRef.current = room;

    const publishRemoteVideo = (track: Track, identity: string) => {
      if (track.kind !== Track.Kind.Video || !track.mediaStreamTrack) return;
      const stream = new MediaStream([track.mediaStreamTrack]);
      if (track.source === Track.Source.ScreenShare) {
        setRemoteScreenStreams((prev) => ({ ...prev, [identity]: stream }));
      } else {
        setRemoteStreams((prev) => ({ ...prev, [identity]: stream }));
      }
    };

    const removeRemoteTrack = (track: Track, identity: string) => {
      track.detach().forEach((element) => element.remove());
      if (track.source === Track.Source.ScreenShare) {
        setRemoteScreenStreams((prev) => {
          const next = { ...prev };
          delete next[identity];
          return next;
        });
      } else if (track.kind === Track.Kind.Video) {
        setRemoteStreams((prev) => {
          const next = { ...prev };
          delete next[identity];
          return next;
        });
      }
    };

    const handleSpeaking = () => setMicSpeaking(room.localParticipant.isSpeaking);

    room
      .on(RoomEvent.TrackSubscribed, (track, _publication, participant) => {
        if (track.kind === Track.Kind.Audio) {
          const audio = track.attach();
          audio.autoplay = true;
          audio.setAttribute("playsinline", "true");
          audio.dataset.lkParticipant = participant.identity;
          document.body.appendChild(audio);
          void audio.play().catch(() => {
            // Browsers may defer remote playback until the user interacts with the page.
          });
        } else {
          publishRemoteVideo(track, participant.identity);
        }
      })
      .on(RoomEvent.TrackUnsubscribed, (track, _publication, participant) => {
        removeRemoteTrack(track, participant.identity);
      })
      .on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
        setMicSpeaking(speakers.some((speaker) => speaker.identity === room.localParticipant.identity));
      })
      .on(RoomEvent.LocalTrackPublished, () => syncLocalStreams(room))
      .on(RoomEvent.LocalTrackUnpublished, () => syncLocalStreams(room))
      .on(RoomEvent.Reconnected, () => setConnected(true))
      .on(RoomEvent.Disconnected, () => {
        setConnected(false);
        setCameraStream(null);
        setScreenStream(null);
        setRemoteStreams({});
        setRemoteScreenStreams({});
      });

    room.localParticipant.on(ParticipantEvent.IsSpeakingChanged, handleSpeaking);

    void (async () => {
      const orgId = getSavedOrgId();
      const response = isGuest
        ? await liveOfficeService.guestMediaToken(workspaceId)
        : orgId
          ? await liveOfficeService.mediaToken(orgId, workspaceId, roomId)
          : null;
      const token = response?.data?.token;
      const url =
        response?.data?.url ??
        (response?.data?.livekit_url as string | undefined) ??
        (response?.data?.ws_url as string | undefined);
      if (cancelled) return;
      if (!token || !url) throw new Error("The media token response is missing its URL or token.");

      await room.connect(String(url), String(token));
      if (cancelled) {
        await room.disconnect();
        return;
      }
      setConnected(true);
      syncLocalStreams(room);
      room.remoteParticipants.forEach((participant) => {
        participant.trackPublications.forEach((publication) => {
          if (publication.track) {
            if (publication.track.kind === Track.Kind.Audio) {
              const audio = publication.track.attach();
              audio.autoplay = true;
              audio.setAttribute("playsinline", "true");
              audio.dataset.lkParticipant = participant.identity;
              document.body.appendChild(audio);
              void audio.play().catch(() => {
                // Browsers may defer remote playback until the user interacts with the page.
              });
            } else {
              publishRemoteVideo(publication.track, participant.identity);
            }
          }
        });
      });
    })().catch(() => {
      if (!cancelled) setConnected(false);
    });

    return () => {
      cancelled = true;
      room.localParticipant.off(ParticipantEvent.IsSpeakingChanged, handleSpeaking);
      room.remoteParticipants.forEach((participant) => {
        participant.trackPublications.forEach((publication) => publication.track?.detach().forEach((element) => element.remove()));
      });
      document.querySelectorAll("audio[data-lk-participant]").forEach((element) => element.remove());
      void room.disconnect();
      if (roomRef.current === room) roomRef.current = null;
    };
  }, [sessionKey, workspaceId, roomId, isGuest, syncLocalStreams]);

  const toggleMic = useCallback(async () => {
    const room = roomRef.current;
    if (!room || room.state !== "connected") return;
    const next = !room.localParticipant.isMicrophoneEnabled;
    await room.localParticipant.setMicrophoneEnabled(next);
    setMicOn(next);
  }, []);

  const toggleCamera = useCallback(async () => {
    const room = roomRef.current;
    if (!room || room.state !== "connected") return;
    await room.localParticipant.setCameraEnabled(!room.localParticipant.isCameraEnabled);
    syncLocalStreams(room);
  }, [syncLocalStreams]);

  const toggleScreenShare = useCallback(async () => {
    const room = roomRef.current;
    if (!room || room.state !== "connected") return;
    await room.localParticipant.setScreenShareEnabled(!room.localParticipant.isScreenShareEnabled);
    syncLocalStreams(room);
  }, [syncLocalStreams]);

  return {
    connected, micOn, cameraOn, sharing, micSpeaking,
    cameraStream, screenStream, remoteStreams, remoteScreenStreams,
    toggleMic, toggleCamera, toggleScreenShare,
  };
}
