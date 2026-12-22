export type StudentTrackFilter = "all" | "Frontend" | "Backend" | "UI/UX";

export type StudentHealthStatus =
  | "on_track"
  | "below_min"
  | "watching"
  | "under_review";

export type WeekCellState = "on_time" | "late" | "absent";

export interface StudentDirectoryRecord {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  mobile: string;
  cohort: Exclude<StudentTrackFilter, "all">;
  mentor: string;
  attendanceRate: number;
  lateCount: number;
  status: StudentHealthStatus;
  joinedLabel: string;
  lastSeenLabel: string;
  connectedHours: number;
  lastFourWeeks: WeekCellState[][]; // 4 rows x 7 cols
}