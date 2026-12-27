import type { ReactNode } from "react";
import { toast } from "../../lib/toast";
import { FOCUS } from "./constants";

interface ControlProps {
  icon: ReactNode;

  label: string;

  short: string;
  state?: "on" | "off" | "neutral";
  pressed?: boolean;

  blocked?: string | null;
  busy?: boolean;
  badge?: number;

  named?: boolean;
  onClick: () => void;
}

export function Control({ icon, label, short, state = "neutral", pressed, blocked, busy, badge, named, onClick }: ControlProps) {
  const looks = blocked
    ? "text-[#6b7280] dark:text-white/55"
    : state === "on"
      ? "bg-[#4f3fe3] text-white hover:bg-[#4334c9]"
      : state === "off"
        ? "bg-[#fde8e8] text-[#a11a1a] hover:bg-[#fbd5d5] dark:bg-[#4a1d25] dark:text-[#fecaca] dark:hover:bg-[#5b232d]"
        : "text-text-ink hover:bg-[#eef1f8] dark:text-white dark:hover:bg-white/10";
  return (
    <button
      type="button"
      aria-label={blocked ? `${label}. ${blocked}` : label}
      title={blocked ?? label}
      aria-pressed={pressed}
      aria-disabled={blocked ? true : undefined}
      aria-busy={busy || undefined}
      onClick={() => (blocked ? toast.info(blocked) : onClick())}
      className={`relative flex h-13 min-w-11 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-semibold @lg:min-w-13 @lg:px-2 transition-colors cursor-pointer aria-disabled:cursor-not-allowed ${busy ? "animate-pulse" : ""} ${FOCUS} ${looks}`}
    >
      {icon}
      <span className={`leading-none ${named ? "" : "hidden @lg:block"}`}>{short}</span>
      {badge ? (
        <span className="absolute -top-1 -end-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#dc2626] px-1 text-[11px] font-bold tabular-nums text-white">
          {badge > 99 ? "99+" : badge}
        </span>
      ) : null}
    </button>
  );
}
