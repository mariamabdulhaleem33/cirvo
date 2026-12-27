export type SessionRangeTab = "this_week" | "next_week" | "past";

export type MentorSessionStatus = "done" | "today" | "upcoming";

export type SessionAccentTone = "purple" | "pink" | "amber";

export interface SessionRangeTabOption {
  key: SessionRangeTab;
  label: string;
}

export interface MentorSessionItem {
  id: string;
  dayLabel: string;
  title: string;
  scheduleMeta: string;
  attendanceSummary: string;
  status: MentorSessionStatus;
  accent: SessionAccentTone;
  recordingTo?: string;
  joinTo?: string;
  detailsTo?: string;
}
