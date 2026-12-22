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

type ReviewModalState =
  | { mode: "closed" }
  | { mode: "general" }
  | { mode: "session"; session: StudentSessionItem };

export default function StudentAttendancePage() {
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
        label: "Attendance rate",
        value: `${currentData.attendanceRate}%`,
        note: currentData.rateNote,
        featured: true,
      },
      { id: "on-time", label: "On time", value: currentData.onTime },
      { id: "late", label: "Late", value: currentData.late },
      { id: "absent", label: "Absent", value: currentData.absent },
      { id: "excused", label: "Excused", value: currentData.excused },
    ],
    [currentData]
  );

  const sessionsWithStatus = useMemo(
    () =>
      currentData.recentSessions.map((item) => ({
        ...item,
        badgeText: item.status === "late" ? "Late 2 min" : undefined,
        reviewSent: item.reviewSent || sentReviewIds.includes(item.id),
      })),
    [currentData.recentSessions, sentReviewIds]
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
        title="My attendance"
        subtitle="If a status looks wrong, request a review with a reason and it goes to the admin."
        period={period}
        onPeriodChange={setPeriod}
        onOpenReview={() => setModalState({ mode: "general" })}
      />

      <AttendanceStatsGrid items={kpis} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <AttendanceCalendar
          monthLabel={currentData.monthLabel}
          days={currentData.calendarDays}
        />
        <AttendanceRecentSessions
          sessions={sessionsWithStatus}
          showReviewStatus
        />
      </div>

      <ReviewRequestModal
        open={modalState.mode !== "closed"}
        title="Request attendance review"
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