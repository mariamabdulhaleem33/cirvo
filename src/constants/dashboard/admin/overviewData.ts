import type { TeamFilter, TeamKpiSnapshot } from "@/types/dashboard/admin/adminOverview";


export const OVERVIEW_META = {
  greeting: { en: "Good evening", ar: "مساء الخير ا " },
  dateLine: { en: "Tuesday, December 1, 2026", ar: "الثلاثاء، 1 ديسمبر 2026" },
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
  pendingReview: 0,
  onTimeRatePct: 0,
  onTimeDeltaPct: 0,
  lateDelta: 0,
};

