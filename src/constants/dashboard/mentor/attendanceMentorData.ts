import type { MentorAttendanceStats, MentorStudentAttendanceRecord } from "@/types/dashboard/attendance";

export function computeMentorAttendanceStats(
  records: MentorStudentAttendanceRecord[]
): MentorAttendanceStats {
  const present = records.filter(
    (r) => r.status === "on_time" || r.status === "late" || r.status === "partial"
  ).length;
  const late = records.filter((r) => r.status === "late").length;
  const absent = records.filter((r) => r.status === "absent").length;

  const connectedRows = records.filter((r) => r.connectedMinutes > 0);
  const avgMinutes = connectedRows.length
    ? Math.round(
        connectedRows.reduce((sum, r) => sum + r.connectedMinutes, 0) /
          connectedRows.length
      )
    : 0;

  return {
    total: records.length,
    present,
    late,
    absent,
    avgConnected: `${Math.floor(avgMinutes / 60)}h ${avgMinutes % 60}m`,
  };
}
