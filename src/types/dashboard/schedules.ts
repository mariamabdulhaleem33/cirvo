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
  dayIndex: number;
  startHour: number;
  durationHours: number;
  timeLabel: string;
  graceLabel?: string;
  variant: ScheduleBlockVariant;
  audience: "mentors" | "students" | "all";
}

export interface NewSchedulePayload {
  kind: "weekly" | "one_off";

  target: { type: "member" | "team"; id: string };
  title: string;

  startDate: string;

  endDate: string;
  startTime: string;
  endTime: string;
  graceMinutes: number;
  breakMinutes: number;

  minAttendanceMinutes: number | null;

  timezone: string;

  days: number[];
}

export type ScheduleWeek = "this_week" | "next_week";
