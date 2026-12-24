import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useSettings } from "@/context/SettingsContext";

interface LocalMediaState {
  micOn: boolean;
  cameraOn: boolean;
  sharing: boolean;
  /** Live voice-activity detection while the mic is on. */
  micSpeaking: boolean;
  cameraStream: MediaStream | null;
  screenStream: MediaStream | null;
  toggleMic: () => Promise<void>;
  toggleCamera: () => Promise<void>;
  toggleScreenShare: () => Promise<void>;
}

function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

/**
 * Real local media capture for the virtual office meeting layer:
 * mic (with speaking detection), camera preview, and screen share.
 */
export function useLocalMedia(): LocalMediaState {
  const { t } = useSettings();

  const [micOn, setMicOn] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [micSpeaking, setMicSpeaking] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);

  const micStreamRef = useRef<MediaStream | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const speakIntervalRef = useRef<number | null>(null);

  const permissionError = useCallback(
    (device: "mic" | "camera" | "screen") => {
      const msg =
        device === "mic"
          ? t(
              "Microphone permission was blocked — allow it from the browser bar.",
              "إذن المايك اترفض — اسمحي بيه من شريط المتصفح.",
            )
          : device === "camera"
            ? t(
                "Camera permission was blocked — allow it from the browser bar.",
                "إذن الكاميرا اترفض — اسمحي بيه من شريط المتصفح.",
              )
            : t("Screen sharing was cancelled.", "مشاركة الشاشة اتلغت.");
      toast.error(msg);
    },
    [t],
  );

  const startMicAnalysis = useCallback((stream: MediaStream) => {
    try {
      const Ctx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      speakIntervalRef.current = window.setInterval(() => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        setMicSpeaking(rms > 0.045);
      }, 180);
    } catch {
      // Speaking indicator is best-effort; the mic itself still works.
    }
  }, []);

  const stopMicAnalysis = useCallback(() => {
    if (speakIntervalRef.current !== null) {
      window.clearInterval(speakIntervalRef.current);
      speakIntervalRef.current = null;
    }
    audioCtxRef.current?.close().catch(() => undefined);
    audioCtxRef.current = null;
    setMicSpeaking(false);
  }, []);

  const toggleMic = useCallback(async () => {
    // Turning off — just mute the tracks (no permission prompt next time).
    if (micOn) {
      micStreamRef.current?.getAudioTracks().forEach((tr) => (tr.enabled = false));
      setMicOn(false);
      stopMicAnalysis();
      return;
    }
    // Re-enable an existing stream if we still have one.
    if (micStreamRef.current) {
      micStreamRef.current.getAudioTracks().forEach((tr) => (tr.enabled = true));
      setMicOn(true);
      startMicAnalysis(micStreamRef.current);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      setMicOn(true);
      startMicAnalysis(stream);
      toast.success(t("Microphone is on — people can hear you now.", "الميكروفون يعمل — يمكن للآخرين سماعك الآن."));
    } catch {
      permissionError("mic");
    }
  }, [micOn, permissionError, startMicAnalysis, stopMicAnalysis, t]);

  const toggleCamera = useCallback(async () => {
    if (cameraOn) {
      stopStream(cameraStreamRef.current);
      cameraStreamRef.current = null;
      setCameraStream(null);
      setCameraOn(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 960 }, facingMode: "user" },
      });
      cameraStreamRef.current = stream;
      setCameraStream(stream);
      setCameraOn(true);
    } catch {
      permissionError("camera");
    }
  }, [cameraOn, permissionError]);

  const toggleScreenShare = useCallback(async () => {
    if (sharing) {
      stopStream(screenStreamRef.current);
      screenStreamRef.current = null;
      setScreenStream(null);
      setSharing(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      screenStreamRef.current = stream;
      setScreenStream(stream);
      setSharing(true);
      // The browser's native "Stop sharing" button ends the track.
      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        stopStream(screenStreamRef.current);
        screenStreamRef.current = null;
        setScreenStream(null);
        setSharing(false);
      });
      toast.success(t("You're sharing your screen.", "أنتِ تشاركين شاشتك الآن."));
    } catch {
      permissionError("screen");
    }
  }, [sharing, permissionError, t]);

  // Clean everything up when leaving the office page.
  useEffect(() => {
    return () => {
      stopStream(micStreamRef.current);
      stopStream(cameraStreamRef.current);
      stopStream(screenStreamRef.current);
      if (speakIntervalRef.current !== null) {
        window.clearInterval(speakIntervalRef.current);
      }
      audioCtxRef.current?.close().catch(() => undefined);
    };
  }, []);

  return {
    micOn,
    cameraOn,
    sharing,
    micSpeaking,
    cameraStream,
    screenStream,
    toggleMic,
    toggleCamera,
    toggleScreenShare,
  };
}
