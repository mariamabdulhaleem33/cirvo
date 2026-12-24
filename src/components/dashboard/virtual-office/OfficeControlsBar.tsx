import {
  Hand,
  LogOut,
  Mic,
  MicOff,
  MonitorUp,
  Video,
  VideoOff,
} from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

interface OfficeControlsBarProps {
  inMeeting: boolean;
  isMicOn: boolean;
  isCameraOn: boolean;
  isHandRaised: boolean;
  isScreenSharing: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onToggleHand: () => void;
  onToggleScreenShare: () => void;
  onLeave: () => void;
}

export default function OfficeControlsBar({
  inMeeting,
  isMicOn,
  isCameraOn,
  isHandRaised,
  isScreenSharing,
  onToggleMic,
  onToggleCamera,
  onToggleHand,
  onToggleScreenShare,
  onLeave,
}: OfficeControlsBarProps) {
  const { t } = useSettings();

  return (
    <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-[#0f172a]/85 backdrop-blur-md px-3 py-2 shadow-2xl max-w-full">
      {/* Leave the office — always available */}
      <button
        type="button"
        onClick={onLeave}
        className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#ef4444]/90 hover:bg-[#dc2626] text-xs font-semibold text-white transition-colors cursor-pointer shrink-0"
      >
        <LogOut className="w-4 h-4" />
        {t("Leave", "مغادرة")}
      </button>

      {inMeeting ? (
        <>
          {/* Camera */}
          <button
            type="button"
            onClick={onToggleCamera}
            aria-label={isCameraOn ? t("Turn camera off", "أطفئي الكاميرا") : t("Turn camera on", "شغّلي الكاميرا")}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isCameraOn
                ? "bg-white/10 text-white hover:bg-white/20"
                : "bg-[#ef4444]/85 text-white hover:bg-[#dc2626]"
            }`}
          >
            {isCameraOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
          </button>

          {/* Raise hand */}
          <button
            type="button"
            onClick={onToggleHand}
            aria-label={isHandRaised ? t("Lower hand", "انزلي إيدك") : t("Raise hand", "ارفعي إيدك")}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isHandRaised
                ? "bg-[#f59e0b] text-[#0f172a]"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <Hand className="w-4 h-4" />
          </button>

          {/* Share screen */}
          <button
            type="button"
            onClick={onToggleScreenShare}
            aria-label={isScreenSharing ? t("Stop sharing screen", "أوقفي مشاركة الشاشة") : t("Share screen", "شاركي الشاشة")}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isScreenSharing
                ? "bg-[#2563eb] text-white"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <MonitorUp className="w-4 h-4" />
          </button>

          {/* Mic */}
          <button
            type="button"
            onClick={onToggleMic}
            aria-label={isMicOn ? t("Mute microphone", "اكتمي المايك") : t("Unmute microphone", "شغّلي المايك")}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isMicOn
                ? "bg-white/10 text-white hover:bg-white/20"
                : "bg-[#ef4444]/85 text-white hover:bg-[#dc2626]"
            }`}
          >
            {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>
        </>
      ) : (
        <span className="hidden sm:inline text-[11px] text-white/55 px-2 leading-snug">
          {t(
            "Mic, camera and sharing turn on inside a meeting",
            "الميكروفون والكاميرا والمشاركة تعمل داخل الاجتماع",
          )}
        </span>
      )}
    </div>
  );
}
