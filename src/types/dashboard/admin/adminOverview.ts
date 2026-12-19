export type TeamFilter = "all" | "Frontend" | "Backend" | "UI/UX";
export type DatePreset = "today" | "yesterday" | "custom";

export interface TeamKpiSnapshot {
  presentNow: number;
  expectedTotal: number;
  onTime: number;
  onTimeDeltaPct: number;
  late: number;
  lateDelta: number;
  absent: number;
  pendingReview: number;
}

export interface AttendanceContactRow {
  id: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  name: string;
  phone: string;
  team: Exclude<TeamFilter, "all">;
  bucket: "late" | "absent";
  dateKey: "today" | "yesterday";
}

export interface PunctualityDayBar {
  dayLabel: string;
  onTime: number;
  late: number;
  absent: number;
}

export interface ReviewItem {
  id: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  name: string;
  badgeLabel: "Pending review" | "Partial" | "Late" | "Absent";
  badgeBg: string;
  badgeColor: string;
  note: string;
  team: Exclude<TeamFilter, "all">;
}

export interface LiveOfficeMember {
  id: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  name: string;
  room: string;
  statusText: string;
  statusDotColor: string;
  team: Exclude<TeamFilter, "all">;
}

export interface TeamComparisonItem {
  team: Exclude<TeamFilter, "all">;
  punctualPct: number;
  barGradient: string;
}