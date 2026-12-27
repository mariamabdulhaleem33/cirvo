import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import ReviewRequestModal from "@/components/dashboard/attendance/ReviewRequestModal";
import AttendanceCalendar from "@/components/dashboard/attendance/AttendanceCalendar";
import AttendanceHeader from "@/components/dashboard/attendance/AttendanceHeader";
import AttendanceStatsGrid from "@/components/dashboard/attendance/AttendanceStatsGrid";
import AttendanceRecentSessions from "@/components/dashboard/attendance/AttendanceRecentSessions";
import type {
  AttendanceKpiItem,
  AttendancePeriod,
  StudentSessionItem,
} from "@/types/dashboard/attendance";
import { useSettings } from "@/context/useSettings";
import {
  useAttendanceQuery,
  useCorrectionRequestsQuery,
} from "@/hooks/queries/useOrgQueries";
import { correctionRequestsService } from "@/services/attendance.service";
import { getSavedOrgId } from "@/lib/auth";
import { apiErrorMessage } from "@/lib/apiError";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { buildMonthAttendance, monthRange } from "@/lib/attendanceMapping";
import { TablePageSkeleton } from "@/components/dashboard/skeletons";

type ReviewModalState =
  | { mode: "closed" }
  | { mode: "session"; session: StudentSessionItem };

export default function StudentAttendancePage() {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();
  const meQuery = useCurrentUserQuery();
  const activeOrgId =
    meQuery.data?.activeMembership?.organization?.id ?? getSavedOrgId();

  const [period, setPeriod] = useState<AttendancePeriod>("this_month");
  const [sentReviewIds, setSentReviewIds] = useState<string[]>([]);
  const [modalState, setModalState] = useState<ReviewModalState>({
    mode: "closed",
  });

  const range = useMemo(
    () => monthRange(period === "this_month" ? 0 : -1),
    [period],
  );
  const attendanceQuery = useAttendanceQuery({ from: range.from, to: range.to });

  const reviewRequestsQuery = useCorrectionRequestsQuery();

  const requestedSessionIds = useMemo(() => {
    const set = new Set<string>();
    for (const r of reviewRequestsQuery.data?.data ?? []) {
      if (r.status && r.status !== "pending") continue;
      const sessionId =
        r.attendance?.id ??
        r.attendance_session?.id ??
        r.attendance_session_id;
      if (typeof sessionId === "string" && sessionId) set.add(sessionId);
    }
    return set;
  }, [reviewRequestsQuery.data]);

  const currentData = useMemo(
    () =>
      buildMonthAttendance(
        attendanceQuery.data?.data ?? [],
        range.year,
        range.month,
        language,
      ),
    [attendanceQuery.data, range, language],
  );

  const kpis = useMemo<AttendanceKpiItem[]>(
    () => [
      {
        id: "rate",
        label: t("Attendance rate", "نسبة الحضور"),

        value: currentData.total > 0 ? `${currentData.attendanceRate}%` : "—",
        note:
          currentData.total === 0
            ? t("No sessions yet", "لا توجد جلسات بعد")
            : currentData.attendanceRate >= 80
              ? t("Above minimum", "أعلى من الحد الأدنى")
              : t("Below minimum", "أقل من الحد الأدنى"),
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
        reviewSent:
          item.reviewSent ||
          requestedSessionIds.has(item.id) ||
          sentReviewIds.includes(item.id),
      })),
    [currentData.recentSessions, requestedSessionIds, sentReviewIds]
  );

  const reviewMutation = useMutation({
    mutationFn: (payload: { sessionId: string; reason: string }) => {
      if (!activeOrgId) throw new Error("No active organization");
      return correctionRequestsService.create(activeOrgId, {
        attendance_session_id: payload.sessionId,
        reason: payload.reason,
      });
    },
    onSuccess: (_data, payload) => {
      toast.success(t("Review request sent", "اتبعت طلب المراجعة"));

      setSentReviewIds((prev) =>
        prev.includes(payload.sessionId) ? prev : [...prev, payload.sessionId],
      );
      setModalState({ mode: "closed" });
      queryClient.invalidateQueries({ queryKey: ["correction-requests"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-review-count"] });
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t("Couldn't send the request.", "تعذّر إرسال الطلب."))),
  });

  const handleSubmitReview = (reason: string) => {
    if (modalState.mode === "session") {
      reviewMutation.mutate({ sessionId: modalState.session.id, reason });
    }
  };

  if (attendanceQuery.isLoading) {
    return <TablePageSkeleton />;
  }

  return (
    <section className="space-y-6 min-w-0">
      <AttendanceHeader
        title={t("My attendance", "حضوري")}
        subtitle={t(
          "Pending review is not a review request. Once the backend returns a final status, you can ask an admin to review it.",
          "قيد المراجعة لا تعني طلب مراجعة. بعد أن يرجع الباك حالة نهائية، يمكنك طلب مراجعتها من الأدمن.",
        )}
        period={period}
        onPeriodChange={setPeriod}
      />

      <AttendanceStatsGrid items={kpis} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <AttendanceCalendar
          monthLabel={currentData.monthLabel}
          days={currentData.days}
        />
        <AttendanceRecentSessions
          sessions={sessionsWithStatus}
          showReviewStatus
          onRequestReview={(session) =>
            setModalState({ mode: "session", session })
          }
        />
      </div>

      <ReviewRequestModal
        open={modalState.mode !== "closed"}
        title={t("Request attendance review", "طلب مراجعة الحضور")}
        subtitle={
          modalState.mode === "session"
            ? `${modalState.session.title} · ${modalState.session.dateLabel}`
            : undefined
        }
        onClose={() => setModalState({ mode: "closed" })}
        onSubmit={handleSubmitReview}
        isSubmitting={reviewMutation.isPending}
      />
    </section>
  );
}
