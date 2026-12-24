import { useSettings } from "@/context/SettingsContext";
import type { OfficeOnlineMember } from "@/types/dashboard/virtualOffice";

interface SpeakersOverlayProps {
  speakers: OfficeOnlineMember[];
}

export default function SpeakersOverlay({ speakers }: SpeakersOverlayProps) {
  const { t } = useSettings();

  if (speakers.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {speakers.map((speaker) => (
        <div
          key={speaker.id}
          className={`w-44 rounded-2xl border px-4 py-3.5 backdrop-blur-md transition-all ${
            speaker.isSpeaking
              ? "border-[#34d399]/80 bg-linear-to-br from-[#0f766e]/75 to-[#0b132b]/90 shadow-[0_0_24px_rgba(52,211,153,0.22)]"
              : "border-white/15 bg-[#0b132b]/80"
          }`}
        >
          <div className="flex flex-col items-center justify-center gap-1.5 text-center">
            <span
              style={{
                backgroundColor: speaker.avatarBg,
                color: speaker.avatarColor,
              }}
              className="w-10 h-10 rounded-full text-xs font-bold flex items-center justify-center"
            >
              {speaker.initials}
            </span>
            <p className="text-xs font-semibold text-white truncate max-w-full">
              {speaker.isCurrentUser ? t("You", "أنتِ") : speaker.name}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}