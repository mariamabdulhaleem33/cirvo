export type ReportPeriod = "daily" | "weekly" | "monthly";

export interface HoursComparisonPoint {
  label: string;
  scheduled: number;
  connected: number;
}

export interface PunctualityPoint {
  label: string;
  value: number;
}

export interface MemberReportRow {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  track: string;
  role: "Mentor" | "Student";
  sessionsLabel: string;
  /** null = no attended sessions yet in the range */
  punctuality: number | null;
  avgLateness: string;
  connectedLabel: string;
  leftEarly: number;
}

export interface ReportPeriodDataset {
  hoursData: HoursComparisonPoint[];
  punctualityTrend: PunctualityPoint[];
  members: MemberReportRow[];
}