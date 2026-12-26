export type ScheduleAudience = "everyone" | "mentors" | "students";

export type ScheduleBlockVariant =
  | "violet"
  | "blue"
  | "teal"
  | "pink"
  | "amber"
  | "holiday";

export interface ScheduleEvent {
  id: string;
  title: string;
  dayIndex: number; // 0 = Sat, 1 = Sun, ..., 6 = Fri
  startHour: number; // 9 = 9 AM ... 21 = 9 PM
  durationHours: number; // e.g., 4, 2, 1.5
  timeLabel: string;
  graceLabel?: string;
  variant: ScheduleBlockVariant;
  audience: "mentors" | "students" | "all";
}

export interface NewSchedulePayload {
  kind: "weekly" | "one_off";
  /** Who the schedule belongs to: one member or one team. */
  target: { type: "member" | "team"; id: string };
  title: string;
  /** YYYY-MM-DD — for one_off this is the session date. */
  startDate: string;
  /** YYYY-MM-DD or "" (no end) — weekly only. */
  endDate: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  graceMinutes: number;
  breakMinutes: number;
  /** null = server default */
  minAttendanceMinutes: number | null;
  /** "" = organization timezone */
  timezone: string;
  /** API weekday numbers: 1 = Monday … 7 = Sunday (weekly only). */
  days: number[];
}

export type ScheduleWeek = "this_week" | "next_week";