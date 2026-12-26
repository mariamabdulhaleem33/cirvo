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
import { useSettings } from "@/context/SettingsContext";
import {
  useAttendanceQuery,
  useCorrectionRequestsQuery,
} from "@/hooks/queries/useOrgQueries";
import { correctionRequestsService } from "@/services/attendance.service";
import { getSavedOrgId } from "@/lib/auth";
import { buildMonthAttendance, monthRange } from "@/lib/attendanceMapping";
import { TablePageSkeleton } from "@/components/dashboard/skeletons";

type ReviewModalState =
  | { mode: "closed" }
  | { mode: "session"; session: StudentSessionItem };

export default function StudentAttendancePage() {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();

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
  // Requests already sent (open ones) — their sessions show as "review sent".
  const reviewRequestsQuery = useCorrectionRequestsQuery();

  const requestedSessionIds = useMemo(() => {
    const set = new Set<string>();
    for (const r of reviewRequestsQuery.data?.data ?? []) {
      if (r.status && r.status !== "pending") continue;
      const sessionId =
        r.attendance_session?.id ??
        (r as Record<string, unknown>).attendance_session_id;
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
        // No countable sessions yet → show an em dash instead of a fake 100%.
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
    mutationFn: (payload: { sessionId: string; reason: string }) =>
      correctionRequestsService.create(getSavedOrgId()!, {
        attendance_session_id: payload.sessionId,
        reason: payload.reason,
      }),
    onSuccess: (_data, payload) => {
      toast.success(t("Review request sent", "تم إرسال طلب المراجعة"));
      // Mark optimistically only after the server accepted the request.
      setSentReviewIds((prev) =>
        prev.includes(payload.sessionId) ? prev : [...prev, payload.sessionId],
      );
      queryClient.invalidateQueries({ queryKey: ["correction-requests"] });
    },
    onError: () => toast.error(t("Couldn't send the request.", "تعذّر إرسال الطلب.")),
  });

  const handleSubmitReview = (reason: string) => {
    if (modalState.mode === "session") {
      reviewMutation.mutate({ sessionId: modalState.session.id, reason });
    }
    setModalState({ mode: "closed" });
  };

  if (attendanceQuery.isLoading) {
    return <TablePageSkeleton />;
  }

  return (
    <section className="space-y-6 min-w-0">
      <AttendanceHeader
        title={t("My attendance", "حضوري")}
        subtitle={t("If a status looks wrong, request a review with a reason and it goes to the admin.", "لو في حالة شكلها غلط، اطلب مراجعة بسبب وتوصل للأدمن.")}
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
      />
    </section>
  );
}
