import Btn from "@/components/ui/Btn";
import StudentInviteLinkAction from "@/components/dashboard/admin/students/StudentInviteLinkAction";
import type {
  StudentDirectoryRecord,
  WeekCellState,
} from "@/types/dashboard/admin/studentsDirectory";
import { Link } from "react-router-dom";
import { useSettings } from "@/context/useSettings";

interface StudentDetailDrawerProps {
  student: StudentDirectoryRecord | null;
  onOpenReport: (student: StudentDirectoryRecord) => void;
  onSendMessage: (student: StudentDirectoryRecord) => void;
  onToggleStatus: (student: StudentDirectoryRecord) => void;
  onActivate: (student: StudentDirectoryRecord) => void;
  onDelete: (student: StudentDirectoryRecord) => void;
  isTogglingStatus?: boolean;
}

const CELL_COLOR: Record<WeekCellState, string> = {
  on_time: "bg-[#10b981]",
  late: "bg-[#d97706]",
  absent: "bg-[#ef4444]",
  none: "bg-[#e2e8f0] dark:bg-white/10",
};

export default function StudentDetailDrawer({
  student,
  onSendMessage,
  onToggleStatus,
  onActivate,
  onDelete,
  isTogglingStatus,
}: StudentDetailDrawerProps) {
  const { t } = useSettings();

  if (!student) return null;

  const membershipBadge =
    student.membershipStatus === "invited"
      ? {
          dot: "bg-[#3b82f6]",
          text: "text-[#2563eb]",
          label: t("Invited — awaiting acceptance", "مدعو — بانتظار قبول الدعوة"),
        }
      : student.membershipStatus === "suspended"
        ? {
            dot: "bg-[#ef4444]",
            text: "text-[#dc2626]",
            label: t("Suspended", "موقوف"),
          }
        : {
            dot: "bg-[#10b981]",
            text: "text-[#059669]",
            label:
              student.status === "on_track"
                ? t("On track", "على المسار")
                : t("Below minimum", "أقل من الحد"),
          };

  return (
    <aside className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 sm:p-6 space-y-5 self-start">
      <div className="flex items-center gap-3.5">
        <div
          style={{ backgroundColor: student.avatarBg }}
          className="h-12 w-12 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
        >
          {student.initials}
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-text-ink truncate">
            {student.name}
          </h2>
          <p className="text-xs text-text-sub truncate">
            Student, {student.cohort} cohort
          </p>
          <span className={`mt-1 inline-flex items-center gap-1.5 text-xs font-medium ${membershipBadge.text}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${membershipBadge.dot}`} />
            {membershipBadge.label}
          </span>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-y-2.5 text-xs border-t border-[#f1f5f9] dark:border-white/10 pt-4">
        <dt className="text-text-sub">{t("Mentor", "منتور")}</dt>
        <dd className="text-end font-medium text-text-ink">
          {student.mentor}
        </dd>

        <dt className="text-text-sub">{t("Mobile", "الموبايل")}</dt>
        <dd className="text-end font-medium text-text-ink tabular-nums">
          {student.mobile}
        </dd>

        <dt className="text-text-sub">{t("Joined", "انضم")}</dt>
        <dd className="text-end font-medium text-text-ink">
          {student.joinedLabel}
        </dd>

        <dt className="text-text-sub">{t("Last seen", "آخر ظهور")}</dt>
        <dd className="text-end font-medium text-text-ink">
          {student.lastSeenLabel}
        </dd>
      </dl>

      <div className="grid grid-cols-3 gap-2 border-t border-[#f1f5f9] dark:border-white/10 pt-4 text-center">
        <div>
          <p className="text-base font-bold text-text-ink tabular-nums">
            {student.attendanceRate}%
          </p>
          <p className="text-[11px] text-text-sub">{t("Attendance", "الحضور")}</p>
        </div>
        <div>
          <p className="text-base font-bold text-text-ink tabular-nums">
            {student.connectedHours}h
          </p>
          <p className="text-[11px] text-text-sub">{t("Connected", "المتصل")}</p>
        </div>
        <div>
          <p className="text-base font-bold text-text-ink tabular-nums">
            {student.lateCount}
          </p>
          <p className="text-[11px] text-text-sub">{t("Late", "متأخر")}</p>
        </div>
      </div>

      <div className="space-y-2.5 border-t border-[#f1f5f9] dark:border-white/10 pt-4">
        <p className="text-xs font-semibold text-text-ink">{t("Last 4 weeks", "آخر 4 أسابيع")}</p>
        <div className="space-y-1.5">
          {student.lastFourWeeks.map((week, rIdx) => (
            <div key={rIdx} className="grid grid-cols-7 gap-1.5">
              {week.map((state, cIdx) => (
                <span
                  key={cIdx}
                  className={`h-3.5 rounded-sm ${CELL_COLOR[state]}`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 text-[11px] text-text-sub pt-1">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />{t("On time", "في الموعد")}</span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d97706]" />{t("Late", "متأخر")}</span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444]" />{t("Absent", "غائب")}</span>
        </div>
      </div>

      <div className="space-y-2 flex flex-col gap-2 pt-1">
        {student.mobile.replace(/\D/g, "").length >= 8 && (
          <StudentInviteLinkAction
            key={student.id}
            name={student.name}
            phone={student.mobile}
            membershipId={student.id}
          />
        )}

        <div className="rounded-lg bg-[#f8fafc] dark:bg-white/5 px-3 py-2 text-[11px] text-text-sub flex items-center justify-between gap-2">
          <span>{t("Forgot / set password via SMS:", "تعيين أو نسيان الباسورد عبر SMS:")}</span>
          <Link
            to="/auth/forgot-password"
            target="_blank"
            className="font-semibold text-[#2589f5] hover:underline whitespace-nowrap"
          >
            {t("Open page", "فتح الصفحة")}
          </Link>
        </div>

        {student.membershipStatus === "invited" && (
          <Btn
            type="secondary"
            LinkLabel={t("Activate membership (active)", "تفعيل العضوية كعضو نشط (Active)")}
            isLoading={isTogglingStatus}
            onClick={() => onActivate(student)}
          />
        )}

        <Link to={"/admin/reports"}>
          <Btn type="main" label={t("Open student report", "فتح تقرير الطالب")} />
        </Link>

        <Btn
          type="secondary"
          LinkLabel={t("Send message", "إرسال رسالة")}
          onClick={() => onSendMessage(student)}
        />

        {student.membershipStatus !== "invited" && (
          <Btn
            type="secondary"
            LinkLabel={
              student.membershipStatus === "suspended"
                ? t("Reactivate student", "إعادة تفعيل الطالب")
                : t("Suspend student", "إيقاف الطالب")
            }
            isLoading={isTogglingStatus}
            onClick={() => onToggleStatus(student)}
          />
        )}

        <button
          type="button"
          onClick={() => onDelete(student)}
          className="h-10 px-4 rounded-lg text-sm font-medium text-[#b91c1c] hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
        >
          {t("Delete student", "حذف الطالب")}
        </button>
      </div>
    </aside>
  );
}
