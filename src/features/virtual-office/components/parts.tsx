import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { Track } from "livekit-client";
import { avatarPortraitUrl } from "../art/avatar";
import { lookOf } from "../look";
import { STATUS_COLORS } from "../scene/palette";
import type { AvatarLook, PresenceStatus } from "../types";

const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#4f3fe3] focus-visible:ring-offset-2 dark:focus-visible:ring-[#a99cff] dark:focus-visible:ring-offset-[#0d1226]";

interface PortraitProps {
  id: string;
  avatar?: AvatarLook | null;
  status?: PresenceStatus;
  className?: string;
}

export function Portrait({ id, avatar, status, className = "size-9" }: PortraitProps) {
  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      <img
        src={avatarPortraitUrl(lookOf(id, avatar))}
        alt=""
        className="size-full rounded-full object-cover"
      />
      {status && (
        <span
          aria-hidden="true"
          style={{ backgroundColor: STATUS_COLORS[status] }}
          className="absolute -bottom-0.5 -end-0.5 size-3 rounded-full border-2 border-white dark:border-[#0d1226]"
        />
      )}
    </span>
  );
}

interface ActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
  tone?: "plain" | "solid" | "danger";
}

export function Action({ icon, tone = "plain", className = "", children, ...props }: ActionProps) {
  const tones = {
    plain:
      "border border-[#dce3ef] dark:border-white/15 text-text-ink hover:bg-[#f1f5f9] dark:hover:bg-white/10",
    solid: "bg-[#4f3fe3] text-white hover:bg-[#4334c9]",
    danger: "bg-[#b91c1c] text-white hover:bg-[#991b1b]",
  };
  return (
    <button
      type="button"
      className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS} ${tones[tone]} ${className}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}

interface IconActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

export function IconAction({ label, className = "", children, ...props }: IconActionProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-text-sub transition-colors cursor-pointer hover:bg-[#f1f5f9] hover:text-text-ink disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-white/10 ${FOCUS} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface TrackViewProps {
  track: Track;
  mirrored?: boolean;
  fit: "cover" | "contain";
}

export function TrackView({ track, mirrored = false, fit }: TrackViewProps) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    track.attach(element);
    return () => {
      track.detach(element);
    };
  }, [track]);
  return (
    <video
      ref={ref}
      autoPlay
      muted
      playsInline
      className={`absolute inset-0 size-full ${fit === "cover" ? "object-cover" : "object-contain"} ${mirrored ? "-scale-x-100" : ""}`}
    />
  );
}
