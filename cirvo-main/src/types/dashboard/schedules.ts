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
  title: string;
  startTime: string;
  endTime: string;
  graceMinutes: number;
  timezone: string;
  days: number[];
}

export type ScheduleWeek = "this_week" | "next_week";