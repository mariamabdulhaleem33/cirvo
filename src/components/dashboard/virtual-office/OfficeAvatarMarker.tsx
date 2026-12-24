import { Hand, Mic, MicOff, Video } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import type { OfficeOnlineMember } from "@/types/dashboard/virtualOffice";

interface OfficeAvatarMarkerProps {
  member: OfficeOnlineMember;
  isSelected: boolean;
  isMicOn?: boolean;
  isCameraOn?: boolean;
  isHandRaised?: boolean;
  onClick: () => void;
}

export default function OfficeAvatarMarker({
  member,
  isSelected,
  isMicOn = false,
  isCameraOn = false,
  isHandRaised = false,
  onClick,
}: OfficeAvatarMarkerProps) {
  const { t } = useSettings();

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      className="flex flex-col items-center gap-1 cursor-pointer group focus:outline-none in-data-moving:animate-bounce"
      style={{
        animationDuration: "0.5s",
        animationIterationCount: "infinite",
      }}
      aria-label={member.name}
    >
      {isHandRaised && (
        <span className="rounded-full bg-amber-400 text-slate-950 p-1 shadow -mb-1">
          <Hand className="w-3 h-3" />
        </span>
      )}

      <div
        className={`relative rounded-2xl p-0.5 transition-shadow ${
          member.isSpeaking
            ? "ring-2 ring-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.55)]"
            : isSelected
              ? "ring-2 ring-sky-400"
              : ""
        }`}
      >
        <svg width="42" height="48" viewBox="0 0 42 48" fill="none">
          <ellipse cx="21" cy="44" rx="13" ry="4" fill="rgba(0,0,0,0.35)" />
          <path
            d="M8 41C8 33.5 13.5 29 21 29C28.5 29 34 33.5 34 41V43H8V41Z"
            fill={member.avatarBg}
          />
          <circle
            cx="21"
            cy="18"
            r="10"
            fill="#fde68a"
            stroke="#ffffff"
            strokeWidth="2"
          />
          <text
            x="21"
            y="38.5"
            textAnchor="middle"
            fill={member.avatarColor}
            fontSize="9"
            fontWeight="700"
          >
            {member.initials}
          </text>
        </svg>

        <span
          className={`absolute -bottom-1 -inset-e-1 h-5 w-5 rounded-full flex items-center justify-center border border-slate-900 ${
            isMicOn ? "bg-emerald-500 text-white" : "bg-slate-800 text-slate-300"
          }`}
        >
          {isCameraOn ? (
            <Video className="w-2.5 h-2.5" />
          ) : isMicOn ? (
            <Mic className="w-2.5 h-2.5" />
          ) : (
            <MicOff className="w-2.5 h-2.5" />
          )}
        </span>
      </div>

      <span className="rounded-md bg-slate-950/80 px-2 py-0.5 text-[10px] font-medium text-white whitespace-nowrap border border-white/10">
        {member.isCurrentUser ? t("You", "أنتِ") : member.name.split(" ")[0]}
      </span>
    </button>
  );
}