import type { TeamFilter, TeamKpiSnapshot } from "@/types/dashboard/admin/adminOverview";

export const OVERVIEW_META = {
  greeting: { en: "Welcome back", ar: "أهلًا بعودتك" },
  dateLine: { en: "", ar: "" },
  teams: ["all"] as TeamFilter[],
};

export const EMPTY_KPI: TeamKpiSnapshot = {
  expectedTotal: 0,
  presentNow: 0,
  onTime: 0,
  onTimeCount: 0,
  late: 0,
  lateCount: 0,
  absent: 0,
  absentCount: 0,
  excused: 0,
  pendingVerification: 0,
  pendingReview: 0,
  onTimeRatePct: null,
  onTimeDeltaPct: null,
  lateDelta: null,
  connectedSeconds: 0,
};
