import { useMemo, useState } from "react";
import { Download } from "lucide-react";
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
import { connectedLabel, fmtTime, normalizeStatus } from "@/lib/attendanceMapping";
import type { MentorStudentAttendanceRecord } from "@/types/dashboard/attendance";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";
import { TablePageSkeleton } from "@/components/dashboard/skeletons";

/** Local (not UTC) ISO date — UTC flips "today" hours early for EG time. */
function localIsoDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function MentorStudentsAttendancePage() {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();
  const meQuery = useCurrentUserQuery();
  const ownMembershipId = meQuery.data?.activeMembership?.id;
  const todayIso = localIsoDay(new Date());
  const attendanceQuery = useAttendanceQuery({ from: todayIso, to: todayIso });
  const reviewRequestsQuery = useCorrectionRequestsQuery();
  const [requestTarget, setRequestTarget] =
    useState<MentorStudentAttendanceRecord | null>(null);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);

  // Sessions already having an open correction request show as requested.
  const requestedSessionIds = useMemo(() => {
    const set = new Set<string>(requestedIds);
    for (const r of reviewRequestsQuery.data?.data ?? []) {
      if (r.status && r.status !== "pending") continue;
      const sessionId =
        r.attendance_session?.id ??
        (r as Record<string, unknown>).attendance_session_id;
      if (typeof sessionId === "string" && sessionId) set.add(sessionId);
    }
    return set;
  }, [reviewRequestsQuery.data, requestedIds]);

  const records = useMemo<MentorStudentAttendanceRecord[]>(() => {
    return (attendanceQuery.data?.data ?? [])
      .filter((s) => (s.membership?.role ?? "student") === "student")
      .map((s) => {
        const mid = s.membership?.id ?? "";
        const name = s.membership?.name ?? s.membership?.user?.name ?? "—";
        const connected = s.connected_seconds ?? 0;
        const lateMin = Math.round((s.counted_late_seconds ?? 0) / 60);
        return {
          id: s.attendance_session_id ?? mid,
          studentName: name,
          initials: initialsOf(name),
          avatarBg: avatarColorOf(mid || name),
          schedule: `${fmtTime(s.starts_at, language) ?? "—"} – ${fmtTime(s.ends_at, language) ?? "—"}`,
          firstJoin: fmtTime(s.first_join_at, language),
          latenessLabel: s.first_join_at ? (lateMin > 0 ? (language === "ar" ? `${lateMin} د` : `${lateMin} min`) : "0") : "—",
          connectedLabel: connectedLabel(connected, language),
          connectedMinutes: Math.round(connected / 60),
          status: normalizeStatus(s.status),
          // Upcoming rows have no attendance record yet — nothing to dispute.
          adjustable: Boolean(s.attendance_session_id),
          editRequested: s.attendance_session_id
            ? requestedSessionIds.has(s.attendance_session_id)
            : false,
        };
      });
  }, [attendanceQuery.data, requestedSessionIds, language]);

  const stats = useMemo(() => computeMentorAttendanceStats(records), [records]);

  const requestMutation = useMutation({
    mutationFn: (payload: { sessionId: string; reason: string }) =>
      correctionRequestsService.create(getSavedOrgId()!, {
        attendance_session_id: payload.sessionId,
        reason: payload.reason,
      }),
    onSuccess: (_data, payload) => {
      toast.success(t("Edit request sent", "تم إرسال طلب التعديل"));
      // Mark as requested only after the server accepted it.
      setRequestedIds((prev) =>
        prev.includes(payload.sessionId) ? prev : [...prev, payload.sessionId],
      );
      queryClient.invalidateQueries({ queryKey: ["correction-requests"] });
    },
    onError: () => toast.error(t("Couldn't send the request.", "تعذّر إرسال الطلب.")),
  });

  const handleSubmitEditRequest = (reason: string) => {
    if (!requestTarget) return;
    requestMutation.mutate({ sessionId: requestTarget.id, reason });
    setRequestTarget(null);
  };

  if (attendanceQuery.isLoading) {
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
              "Today's attendance for your students. Admins make changes; you can request one with a reason.",
              "حضور طلابك اليوم. يعدّلها المسؤولون؛ ويمكنك طلب تعديل مع ذكر السبب."
            )}
          </p>
        </div>

        <div className="w-1/4">
          <Btn
            type="secondary"
            LinkLabel={t("Export CSV", "تصدير CSV")}
            ico={<Download className="w-4 h-4" />}
            onClick={() => {
              const orgId = getSavedOrgId();
              if (!orgId) return;
              // Server-side CSV export; mentors must pass their own
              // membership id (the backend scopes the export to their
              // students).
              const params = new URLSearchParams({ from: todayIso, to: todayIso });
              if (ownMembershipId) params.set("mentor_id", ownMembershipId);
              window.open(
                `${attendanceService.exportUrl(orgId)}?${params.toString()}`,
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
      />
    </section>
  );
}
