import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import AttendanceCalendar from "@/components/dashboard/attendance/AttendanceCalendar";
import AttendanceHeader from "@/components/dashboard/attendance/AttendanceHeader";
import AttendanceRecentSessions from "@/components/dashboard/attendance/AttendanceRecentSessions";
import AttendanceStatsGrid from "@/components/dashboard/attendance/AttendanceStatsGrid";
import ReviewRequestModal from "@/components/dashboard/attendance/ReviewRequestModal";
import type { AttendanceKpiItem, StudentSessionItem } from "@/types/dashboard/attendance";
import { useSettings } from "@/context/useSettings";
import { useAttendanceQuery, useCorrectionRequestsQuery } from "@/hooks/queries/useOrgQueries";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { getSavedOrgId } from "@/lib/auth";
import { apiErrorMessage } from "@/lib/apiError";
import { correctionRequestsService } from "@/services/attendance.service";
import { buildMonthAttendance, monthRange } from "@/lib/attendanceMapping";
import { TablePageSkeleton } from "@/components/dashboard/skeletons";

export default function MentorAttendancePage() {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();
  const meQuery = useCurrentUserQuery();
  const ownMembershipId = meQuery.data?.activeMembership?.id;
  const activeOrgId =
    meQuery.data?.activeMembership?.organization?.id ?? getSavedOrgId();

  const range = useMemo(() => monthRange(0), []);
  const attendanceQuery = useAttendanceQuery({ from: range.from, to: range.to });
  const reviewRequestsQuery = useCorrectionRequestsQuery();
  const [requestTarget, setRequestTarget] = useState<StudentSessionItem | null>(null);
  const [sentReviewIds, setSentReviewIds] = useState<string[]>([]);

  const data = useMemo(
    () =>
      buildMonthAttendance(
        (attendanceQuery.data?.data ?? []).filter(
          (session) => ownMembershipId && session.membership?.id === ownMembershipId,
        ),
        range.year,
        range.month,
        language,
      ),
    [attendanceQuery.data, ownMembershipId, range, language],
  );

  const requestedSessionIds = useMemo(() => {
    const ids = new Set<string>(sentReviewIds);
    for (const request of reviewRequestsQuery.data?.data ?? []) {
      if (request.status && request.status !== "pending") continue;
      const attendance = request.attendance ?? request.attendance_session;
      if (
        ownMembershipId &&
        attendance?.membership?.id &&
        attendance.membership.id !== ownMembershipId
      ) {
        continue;
      }
      const sessionId = attendance?.id ?? request.attendance_session_id;
      if (sessionId) ids.add(sessionId);
    }
    return ids;
  }, [reviewRequestsQuery.data, sentReviewIds, ownMembershipId]);

  const sessions = useMemo(
    () =>
      data.recentSessions.map((session) => ({
        ...session,
        reviewSent: requestedSessionIds.has(session.id),
      })),
    [data.recentSessions, requestedSessionIds],
  );

  const punctuality = useMemo(() => {
    const decided = data.onTime + data.late;
    return decided > 0 ? Math.round((data.onTime / decided) * 100) : null;
  }, [data.onTime, data.late]);

  const kpiItems = useMemo<AttendanceKpiItem[]>(
    () => [
      {
        id: "punctuality-rate",
        label: t("Punctuality rate", "نسبة الالتزام بالمواعيد"),
        value: punctuality === null ? "—" : `${punctuality}%`,
        featured: true,
      },
      {
        id: "sessions-attended",
        label: t("Sessions attended", "الجلسات التي حضرتها"),
        value: `${data.attended} / ${data.total}`,
      },
      {
        id: "avg-lateness",
        label: t("Avg. lateness", "متوسط التأخير"),
        value:
          data.avgLateMin > 0
            ? language === "ar" ? `${data.avgLateMin} د` : `${data.avgLateMin} min`
            : "0",
      },
      {
        id: "connected-hours",
        label: t("Connected hours", "ساعات الاتصال"),
        value: language === "ar" ? `${data.connectedHours} س` : `${data.connectedHours}h`,
      },
    ],
    [data, punctuality, t, language],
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
      setSentReviewIds((previous) =>
        previous.includes(payload.sessionId) ? previous : [...previous, payload.sessionId],
      );
      setRequestTarget(null);
      queryClient.invalidateQueries({ queryKey: ["correction-requests"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-review-count"] });
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t("Couldn't send the request.", "تعذّر إرسال الطلب."))),
  });

  if (attendanceQuery.isLoading || meQuery.isLoading) {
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
      />

      <AttendanceStatsGrid items={kpiItems} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <AttendanceCalendar monthLabel={data.monthLabel} days={data.days} />
        <AttendanceRecentSessions
          sessions={sessions}
          showReviewStatus
          onRequestReview={setRequestTarget}
        />
      </div>

      <ReviewRequestModal
        open={requestTarget !== null}
        title={t("Request attendance review", "طلب مراجعة الحضور")}
        subtitle={requestTarget ? `${requestTarget.title} · ${requestTarget.dateLabel}` : undefined}
        onClose={() => setRequestTarget(null)}
        onSubmit={(reason) => {
          if (requestTarget) {
            reviewMutation.mutate({ sessionId: requestTarget.id, reason });
          }
        }}
        isSubmitting={reviewMutation.isPending}
      />
    </section>
  );
}
