import { useMemo, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import MentorAttendanceStats from "@/components/dashboard/mentor/attendance/MentorAttendanceStats";
import MentorAttendanceTable from "@/components/dashboard/mentor/attendance/MentorAttendanceTable";
import ReviewRequestModal from "@/components/dashboard/attendance/ReviewRequestModal";
import { computeMentorAttendanceStats } from "@/constants/dashboard/mentor/attendanceMentorData";
import {
  useAttendanceQuery,
  useCorrectionRequestsQuery,
} from "@/hooks/queries/useOrgQueries";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { attendanceService, correctionRequestsService } from "@/services/attendance.service";
import { getSavedOrgId } from "@/lib/auth";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import { apiErrorMessage } from "@/lib/apiError";
import { toLocalIsoDate } from "@/lib/overviewDate";
import { connectedLabel, fmtTime, normalizeStatus } from "@/lib/attendanceMapping";
import type { MentorStudentAttendanceRecord } from "@/types/dashboard/attendance";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/useSettings";
import { TablePageSkeleton } from "@/components/dashboard/skeletons";

export default function MentorStudentsAttendancePage() {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();
  const meQuery = useCurrentUserQuery();
  const ownMembershipId = meQuery.data?.activeMembership?.id;
  const activeOrgId =
    meQuery.data?.activeMembership?.organization?.id ?? getSavedOrgId();
  const todayIso = toLocalIsoDate();
  const attendanceQuery = useAttendanceQuery({ from: todayIso, to: todayIso });
  const reviewRequestsQuery = useCorrectionRequestsQuery();
  const [requestTarget, setRequestTarget] =
    useState<MentorStudentAttendanceRecord | null>(null);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);

  const requestedSessionIds = useMemo(() => {
    const set = new Set<string>(requestedIds);
    for (const request of reviewRequestsQuery.data?.data ?? []) {
      if (request.status && request.status !== "pending") continue;
      const sessionId =
        request.attendance?.id ??
        request.attendance_session?.id ??
        request.attendance_session_id;
      if (sessionId) set.add(sessionId);
    }
    return set;
  }, [reviewRequestsQuery.data, requestedIds]);

  const records = useMemo<MentorStudentAttendanceRecord[]>(() => {
    return (attendanceQuery.data?.data ?? [])
      .filter((session) =>
        String(session.membership?.role ?? "student").toLowerCase() === "student",
      )
      .map((session, index) => {
        const membershipId = session.membership?.id ?? "";
        const name = session.membership?.name ?? session.membership?.user?.name ?? "—";
        const connected = session.connected_seconds ?? 0;
        const lateMin = Math.round((session.counted_late_seconds ?? 0) / 60);
        return {

          id:
            session.attendance_session_id ??
            session.scheduled_session_id ??
            `${membershipId || "student"}-${index}`,
          studentName: name,
          initials: initialsOf(name),
          avatarBg: avatarColorOf(membershipId || name),
          schedule: `${fmtTime(session.starts_at, language) ?? "—"} – ${fmtTime(session.ends_at, language) ?? "—"}`,
          firstJoin: fmtTime(session.first_join_at, language),
          latenessLabel: session.first_join_at
            ? lateMin > 0
              ? language === "ar" ? `${lateMin} د` : `${lateMin} min`
              : "0"
            : "—",
          connectedLabel: connectedLabel(connected, language),
          connectedMinutes: Math.round(connected / 60),
          status: normalizeStatus(session.status),

          adjustable: Boolean(session.attendance_session_id),
          editRequested: session.attendance_session_id
            ? requestedSessionIds.has(session.attendance_session_id)
            : false,
        };
      });
  }, [attendanceQuery.data, requestedSessionIds, language]);

  const stats = useMemo(() => computeMentorAttendanceStats(records), [records]);

  const requestMutation = useMutation({
    mutationFn: (payload: { sessionId: string; reason: string }) => {
      if (!activeOrgId) throw new Error("No active organization");
      return correctionRequestsService.create(activeOrgId, {
        attendance_session_id: payload.sessionId,
        reason: payload.reason,
      });
    },
    onSuccess: (_data, payload) => {
      toast.success(t("Edit request sent", "اتبعت طلب التعديل"));
      setRequestedIds((previous) =>
        previous.includes(payload.sessionId) ? previous : [...previous, payload.sessionId],
      );
      setRequestTarget(null);
      queryClient.invalidateQueries({ queryKey: ["correction-requests"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-review-count"] });
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t("Couldn't send the request.", "تعذّر إرسال الطلب."))),
  });

  const handleSubmitEditRequest = (reason: string) => {
    if (!requestTarget) return;
    requestMutation.mutate({ sessionId: requestTarget.id, reason });
  };

  if (attendanceQuery.isLoading || meQuery.isLoading) {
    return <TablePageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
            {t("Students’ attendance", "حضور الطلاب")}
          </h1>
          <p className="text-sm text-text-sub">
            {t(
              "Today's attendance for your students. Pending statuses refresh automatically after the verification window; admins make final corrections.",
              "حضور طلابك اليوم. الحالات المعلّقة تتحدّث تلقائيًا بعد نافذة التحقق، والمسؤولون هم من يجرون التعديلات النهائية.",
            )}
          </p>
          <p className="text-[11px] text-text-sub" dir="ltr">{todayIso}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              void attendanceQuery.refetch();
              void reviewRequestsQuery.refetch();
            }}
            disabled={attendanceQuery.isRefetching}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#dce3ef] dark:border-white/15 px-3 text-xs font-medium text-text-ink hover:bg-[#f8fafc] dark:hover:bg-white/5 disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${attendanceQuery.isRefetching ? "animate-spin" : ""}`} />
            {t("Refresh", "تحديث")}
          </button>
          <Btn
            type="secondary"
            LinkLabel={t("Export CSV", "تصدير CSV")}
            ico={<Download className="w-4 h-4" />}
            onClick={() => {
              if (!activeOrgId) {
                toast.error(t("No active organization selected.", "لا توجد منظمة نشطة محددة."));
                return;
              }
              const params = new URLSearchParams({ from: todayIso, to: todayIso });
              if (ownMembershipId) params.set("mentor_id", ownMembershipId);
              window.open(
                `${attendanceService.exportUrl(activeOrgId)}?${params.toString()}`,
                "_blank",
                "noopener",
              );
            }}
          />
        </div>
      </div>

      <MentorAttendanceStats stats={stats} />

      <MentorAttendanceTable
        records={records}
        onRequestEdit={setRequestTarget}
        errorMessage={
          attendanceQuery.error
            ? apiErrorMessage(
                attendanceQuery.error,
                t("Couldn't load students’ attendance.", "تعذّر تحميل حضور الطلاب."),
              )
            : null
        }
        onRetry={() => void attendanceQuery.refetch()}
      />

      <ReviewRequestModal
        open={requestTarget !== null}
        title={t("Request attendance edit", "طلب تعديل الحضور")}
        subtitle={
          requestTarget
            ? `${requestTarget.studentName} · ${requestTarget.schedule}`
            : undefined
        }
        onClose={() => setRequestTarget(null)}
        onSubmit={handleSubmitEditRequest}
        isSubmitting={requestMutation.isPending}
      />
    </section>
  );
}
