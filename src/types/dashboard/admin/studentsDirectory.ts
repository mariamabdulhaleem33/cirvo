export type StudentTrackFilter = "all" | (string & {});

export type StudentHealthStatus =
  | "on_track"
  | "below_min"
  | "watching"
  | "under_review";

export type WeekCellState = "on_time" | "late" | "absent" | "none";

export interface StudentDirectoryRecord {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  mobile: string;
  cohort: string;
  mentor: string;
  attendanceRate: number;
  lateCount: number;
  status: StudentHealthStatus;
  membershipStatus?: string;
  joinedLabel: string;
  lastSeenLabel: string;
  connectedHours: number;
  lastFourWeeks: WeekCellState[][]; // 4 rows x 7 cols
}