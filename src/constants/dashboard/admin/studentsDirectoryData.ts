import type { StudentDirectoryRecord } from "@/types/dashboard/admin/studentsDirectory";

export function buildStudentsCsvText(rows: StudentDirectoryRecord[]): string {
  const header = [
    "name",
    "mobile",
    "cohort",
    "mentor",
    "attendance_rate",
    "late_count",
    "connected_hours",
    "status",
  ];
  const lines = rows.map((r) =>
    [
      r.name,
      r.mobile,
      r.cohort,
      r.mentor,
      `${r.attendanceRate}%`,
      r.lateCount,
      `${r.connectedHours}h`,
      r.status,
    ].join(",")
  );
  return [header.join(","), ...lines].join("\n");
}
