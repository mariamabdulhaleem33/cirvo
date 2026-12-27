import { Search } from "lucide-react";
import AttendanceMemberCell from "@/components/dashboard/attendance/AttendanceMemberCell";
import type {
  StudentDirectoryRecord,
  StudentHealthStatus,
  StudentTrackFilter,
} from "@/types/dashboard/admin/studentsDirectory";
import { useSettings } from "@/context/useSettings";

interface StudentsDirectoryTableProps {
  students: StudentDirectoryRecord[];
  selectedId: string;
  onSelect: (student: StudentDirectoryRecord) => void;
  trackFilter: StudentTrackFilter;
  onTrackFilterChange: (track: StudentTrackFilter) => void;
  tracks: string[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const STATUS_BADGE: Record<
  StudentHealthStatus,
  { pill: string; dot: string; en: string; ar: string }
> = {
  on_track: {
    pill: "bg-[#ecfdf5] text-[#059669]",
    dot: "bg-[#10b981]",
    en: "On track",
    ar: "على المسار",
  },
  below_min: {
    pill: "bg-[#fef2f2] text-[#dc2626]",
    dot: "bg-[#ef4444]",
    en: "Below min.",
    ar: "أقل من الحد",
  },
  watching: {
    pill: "bg-[#fffbeb] text-[#d97706]",
    dot: "bg-[#f59e0b]",
    en: "Watching",
    ar: "تحت الملاحظة",
  },
  under_review: {
    pill: "bg-[#eff6ff] text-[#2563eb]",
    dot: "bg-[#3b82f6]",
    en: "Under review",
    ar: "قيد المراجعة",
  },
};

export default function StudentsDirectoryTable({
  students,
  selectedId,
  onSelect,
  trackFilter,
  onTrackFilterChange,
  searchQuery,
  onSearchChange,
  tracks,
}: StudentsDirectoryTableProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[#e8ecf5] dark:border-white/10 bg-[#f8fafc] dark:bg-white/5 p-1 gap-1">
          {["all", ...tracks].map((track) => (
            <button
              key={track}
              type="button"
              onClick={() => onTrackFilterChange(track)}
              className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                trackFilter === track
                  ? "bg-white dark:bg-bg-secondary text-text-ink shadow-xs"
                  : "text-text-sub hover:text-text-ink"
              }`}
            >
              {track === "all" ? t("All", "الكل") : track}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("Search students", "ابحث في الطلاب")}
            className="h-9 w-full rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary ps-3 pe-9 text-xs text-text-ink placeholder:text-text-sub focus:outline-none focus:border-[#2589f5]"
          />
          <Search className="w-3.5 h-3.5 text-text-sub pointer-events-none absolute end-3 top-1/2 -translate-y-1/2"/>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-180 border-collapse text-start">
          <thead>
            <tr className="border-b border-[#eef2f7] text-xs font-medium text-text-sub">
              <th className="py-2.5 px-3">{t("Student", "طالب")}</th>
              <th className="py-2.5 px-2">{t("Cohort", "الدفعة")}</th>
              <th className="py-2.5 px-2">{t("Mentor", "منتور")}</th>
              <th className="py-2.5 px-2">{t("Attendance", "الحضور")}</th>
              <th className="py-2.5 px-2">{t("Late", "متأخر")}</th>
              <th className="py-2.5 px-2">{t("Last seen", "آخر ظهور")}</th>
              <th className="py-2.5 px-3">{t("Status", "الحالة")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f5f9] dark:divide-white/5">
            {students.map((student) => {
              const isSelected = student.id === selectedId;
              const baseBadge = STATUS_BADGE[student.status];
              const badge =
                student.membershipStatus === "invited"
                  ? {
                      pill: "bg-[#eff6ff] text-[#2563eb] dark:bg-blue-500/10 dark:text-blue-300",
                      dot: "bg-[#3b82f6]",
                      label: t("Invited", "بانتظار الدعوة"),
                    }
                  : student.membershipStatus === "suspended"
                    ? {
                        pill: "bg-[#fef2f2] text-[#dc2626] dark:bg-red-500/10 dark:text-red-300",
                        dot: "bg-[#ef4444]",
                        label: t("Suspended", "موقوف"),
                      }
                    : {
                        pill: baseBadge.pill,
                        dot: baseBadge.dot,
                        label: t(baseBadge.en, baseBadge.ar),
                      };
              const barColor =
                student.attendanceRate >= 84
                  ? "bg-[#10b981]"
                  : student.attendanceRate >= 80
                    ? "bg-[#f59e0b]"
                    : "bg-[#ef4444]";

              return (
                <tr
                  key={student.id}
                  onClick={() => onSelect(student)}
                  className={`transition-colors cursor-pointer ${
                    isSelected ? "bg-[#eef0ff] dark:bg-[#4f46e5]/20" : "hover:bg-[#fafcff] dark:hover:bg-white/5"
                  }`}
                >
                  <td className="py-3 px-3 rounded-s-xl">
                    <AttendanceMemberCell
                      avatarBg={student.avatarBg}
                      initials={student.initials}
                      name={student.name}
                      subtitle={student.mobile}
                    />
                  </td>
                  <td className="py-3 px-2 text-xs text-text-ink whitespace-nowrap">
                    {student.cohort}
                  </td>
                  <td className="py-3 px-2 text-xs text-text-sub whitespace-nowrap">
                    {student.mentor}
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2 min-w-24">
                      <span className="text-xs font-semibold text-text-ink tabular-nums">
                        {student.attendanceRate}%
                      </span>
                      <div className="h-1.5 flex-1 rounded-full bg-[#e2e8f0] dark:bg-white/10 overflow-hidden">
                        <div
                          style={{ width: `${student.attendanceRate}%` }}
                          className={`h-full rounded-full ${barColor}`}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-xs text-text-ink tabular-nums">
                    {student.lateCount}
                  </td>
                  <td className="py-3 px-2 text-xs text-text-sub whitespace-nowrap">
                    {student.lastSeenLabel}
                  </td>
                  <td className="py-3 px-3 rounded-e-xl whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${badge.pill}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                      {badge.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
