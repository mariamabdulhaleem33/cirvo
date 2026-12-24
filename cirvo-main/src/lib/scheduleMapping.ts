import type { ApiScheduledSession } from "@/types/api";
import type { ScheduleBlockVariant, ScheduleEvent } from "@/types/dashboard/schedules";

/**
 * Week helpers — the schedule grids render Saturday-first weeks.
 * Real scheduled sessions (from the API) get mapped onto the grid.
 */

/** The 7 dates of a Saturday-first week. offsetWeeks=0 → this week. */
export function weekDates(offsetWeeks = 0): Date[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // JS getDay(): Sat=6, Sun=0 … Fri=5 → distance back to Saturday
  const back = (today.getDay() + 1) % 7;
  const saturday = new Date(today);
  saturday.setDate(today.getDate() - back + offsetWeeks * 7);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(saturday);
    d.setDate(saturday.getDate() + i);
    return d;
  });
}

export function weekDayLabels(
  dates: Date[],
  language: "en" | "ar",
): { label: string; index: number }[] {
  return dates.map((d, index) => ({
    label: d.toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", {
      weekday: "short",
      day: "numeric",
    }),
    index,
  }));
}

export function isoDay(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Hour (0-23, fractional) of a session start, in the org timezone if possible. */
function localHours(iso: string | undefined, hhmm: string | undefined): number {
  if (hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    return h + (m || 0) / 60;
  }
  if (!iso) return 9;
  const d = new Date(iso);
  return d.getHours() + d.getMinutes() / 60;
}

const VARIANTS: ScheduleBlockVariant[] = ["violet", "blue", "teal", "pink", "amber"];

function variantOf(seed: string): ScheduleBlockVariant {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return VARIANTS[hash % VARIANTS.length];
}

function timeRangeLabel(start: number, end: number, language: "en" | "ar"): string {
  const fmt = (h: number) => {
    const hh = Math.floor(h) % 24;
    const mm = Math.round((h - Math.floor(h)) * 60);
    const period12 = hh % 12 === 0 ? 12 : hh % 12;
    const suffix = hh < 12 ? (language === "ar" ? "ص" : "AM") : language === "ar" ? "م" : "PM";
    return `${period12}:${String(mm).padStart(2, "0")} ${suffix}`;
  };
  return `${fmt(start)} – ${fmt(end)}`;
}

/** Map one API scheduled session to a grid event for the given week (null if outside). */
export function mapSessionToGridEvent(
  s: ApiScheduledSession,
  dates: Date[],
  language: "en" | "ar",
): ScheduleEvent | null {
  const dateStr = (s.local_date ?? "").slice(0, 10);
  const dayIdx = dates.findIndex((d) => isoDay(d) === dateStr);
  if (dayIdx === -1) return null;

  const policy = (s.policy ?? {}) as {
    name?: string;
    start_time?: string;
    end_time?: string;
    grace_minutes?: number;
  };
  const start = localHours(s.starts_at, policy.start_time);
  const end = localHours(s.ends_at, policy.end_time);
  const duration = Math.max(0.5, end - start);
  const role = (s.membership as { role?: string } | null | undefined)?.role;
  const title =
    policy.name ??
    (s.membership as { user?: { name?: string } } | null | undefined)?.user?.name ??
    (s.membership as { name?: string } | null | undefined)?.name ??
    "Session";

  return {
    id: s.id,
    title,
    dayIndex: dayIdx,
    startHour: start,
    durationHours: duration,
    timeLabel: timeRangeLabel(start, end, language),
    graceLabel:
      policy.grace_minutes != null
        ? language === "ar"
          ? `سماح ${policy.grace_minutes} دقيقة`
          : `${policy.grace_minutes} min grace`
        : undefined,
    variant: variantOf(s.id),
    audience: role === "mentor" ? "mentors" : role === "student" ? "students" : "all",
  };
}

export type SessionLifeStatus = "done" | "today" | "upcoming";

export function sessionLifeStatus(localDate: string): SessionLifeStatus {
  const todayStr = isoDay(new Date());
  if (localDate < todayStr) return "done";
  if (localDate === todayStr) return "today";
  return "upcoming";
}

export { timeRangeLabel, localHours };
