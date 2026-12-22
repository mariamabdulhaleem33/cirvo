import { useMemo, useState } from "react";
import ReviewRequestModal from "@/components/dashboard/attendance/ReviewRequestModal";
import AttendanceCalendar from "@/components/dashboard/attendance/AttendanceCalendar";
import AttendanceHeader from "@/components/dashboard/attendance/AttendanceHeader";
import AttendanceStatsGrid from "@/components/dashboard/attendance/AttendanceStatsGrid";
import AttendanceRecentSessions from "@/components/dashboard/attendance/AttendanceRecentSessions";
import { STUDENT_ATTENDANCE_BY_PERIOD } from "@/constants/dashboard/student/attendanceStudentData";
import type {
  AttendanceKpiItem,
  AttendancePeriod,
  StudentSessionItem,
} from "@/types/dashboard/attendance";
import { useSettings } from "@/context/SettingsContext";

type ReviewModalState =
  | { mode: "closed" }
  | { mode: "general" }
  | { mode: "session"; session: StudentSessionItem };

export default function StudentAttendancePage() {
  const { t } = useSettings();

  const [period, setPeriod] = useState<AttendancePeriod>("this_month");
  const [sentReviewIds, setSentReviewIds] = useState<string[]>(["s-2"]);
  const [modalState, setModalState] = useState<ReviewModalState>({
    mode: "closed",
  });

  const currentData = STUDENT_ATTENDANCE_BY_PERIOD[period];

  const kpis = useMemo<AttendanceKpiItem[]>(
    () => [
      {
        id: "rate",
        label: t("Attendance rate", "نسبة الحضور"),
        value: `${currentData.attendanceRate}%`,
        note: currentData.rateNote === "Above minimum" ? t("Above minimum", "أعلى من الحد الأدنى") : currentData.rateNote,
        featured: true,
      },
      { id: "on-time", label: t("On time", "في الموعد"), value: currentData.onTime },
      { id: "late", label: t("Late", "متأخر"), value: currentData.late },
      { id: "absent", label: t("Absent", "غائب"), value: currentData.absent },
      { id: "excused", label: t("Excused", "بعذر"), value: currentData.excused },
    ],
    [currentData, t]
  );

  const sessionsWithStatus = useMemo(
    () =>
      currentData.recentSessions.map((item) => ({
        ...item,
        badgeText: item.status === "late" ? t("Late 2 min", "تأخير دقيقتين") : undefined,
        reviewSent: item.reviewSent || sentReviewIds.includes(item.id),
      })),
    [currentData.recentSessions, sentReviewIds, t]
  );

  const handleSubmitReview = () => {
    if (modalState.mode === "session") {
      const id = modalState.session.id;
      setSentReviewIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
    setModalState({ mode: "closed" });
  };

  return (
    <section className="space-y-6 min-w-0">
      <AttendanceHeader
        title={t("My attendance", "حضوري")}
        subtitle={t("If a status looks wrong, request a review with a reason and it goes to the admin.", "لو في حالة شكلها غلط، اطلب مراجعة بسبب وتوصل للأدمن.")}
        period={period}
        onPeriodChange={setPeriod}
        onOpenReview={() => setModalState({ mode: "general" })}
      />

      <AttendanceStatsGrid items={kpis} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <AttendanceCalendar
          monthLabel={currentData.monthLabel === "December 2026" ? t("December 2026", "ديسمبر ٢٠٢٦") : t("November 2026", "نوفمبر ٢٠٢٦")}
          days={currentData.calendarDays}
        />
        <AttendanceRecentSessions
          sessions={sessionsWithStatus}
          showReviewStatus
        />
      </div>

      <ReviewRequestModal
        open={modalState.mode !== "closed"}
        title={t("Request attendance review", "طلب مراجعة الحضور")}
        subtitle={
          modalState.mode === "session"
            ? `${modalState.session.title} · ${modalState.session.dateLabel}`
            : "Send a reason to the admin for review"
        }
        onClose={() => setModalState({ mode: "closed" })}
        onSubmit={handleSubmitReview}
      />
    </section>
  );
}