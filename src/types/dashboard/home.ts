export type KpiTone = "default" | "success" | "warning" | "danger" | "muted";

export type SessionStatus = "done" | "next" | "upcoming";

export type FollowUpStatus = "late" | "absent" | "below_minimum" | "under_review";

export interface HomeGreetingConfig {
  title: string;
  subtitle: string;
}

export interface NextSessionBannerConfig {
  eyebrow: string;
  title: string;
  meta: string;
}

export interface KpiCardItem {
  id: string;
  label: string;
  value: string | number;
  caption: string;
  tone?: KpiTone;
  featured?: boolean;
}

export interface MentorSessionItem {
  id: string;
  title: string;
  meta: string;
  status: SessionStatus;
}

export interface StudentFollowUpItem {
  id: string;
  name: string;
  initials: string;
  reason: string;
  status: FollowUpStatus;
}

export interface StudentScheduleItem {
  id: string;
  title: string;
  meta: string;
  status: SessionStatus;
  note?: string;
}

export interface MentorNoteItem {
  author: string;
  initials: string;
  postedAt: string;
  body: string;
}

export interface RecordingItem {
  id: string;
  title: string;
  duration: string;
  href?: string;
}