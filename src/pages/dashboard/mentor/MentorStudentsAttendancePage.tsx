import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import MentorAttendanceStats from "@/components/dashboard/mentor/attendance/MentorAttendanceStats";
import MentorAttendanceTable from "@/components/dashboard/mentor/attendance/MentorAttendanceTable";
import ReviewRequestModal from "@/components/dashboard/attendance/ReviewRequestModal";
import {
  buildMentorAttendanceCsvText,
  computeMentorAttendanceStats,
} from "@/constants/dashboard/mentor/attendanceMentorData";
import { useAttendanceQuery } from "@/hooks/queries/useOrgQueries";
import { correctionRequestsService } from "@/services/attendance.service";
import { getSavedOrgId } from "@/lib/auth";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import { connectedLabel, fmtTime, normalizeStatus } from "@/lib/attendanceMapping";
import type { MentorStudentAttendanceRecord } from "@/types/dashboard/attendance";
import CsvReadyModal from "@/components/dashboard/admin/attendance/CsvReadyModal";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";
import { TablePageSkeleton } from "@/components/dashboard/skeletons";

export default function MentorStudentsAttendancePage() {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();
  const todayIso = new Date().toISOString().slice(0, 10);
  const attendanceQuery = useAttendanceQuery({ from: todayIso, to: todayIso });
  const [requestTarget, setRequestTarget] =
    useState<MentorStudentAttendanceRecord | null>(null);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);
  const [csvModalText, setCsvModalText] = useState<string | null>(null);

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
          editRequested: requestedIds.includes(s.attendance_session_id ?? mid),
        };
      });
  }, [attendanceQuery.data, requestedIds, language]);

  const stats = useMemo(() => computeMentorAttendanceStats(records), [records]);

  const requestMutation = useMutation({
    mutationFn: (payload: { sessionId: string; reason: string }) =>
      correctionRequestsService.create(getSavedOrgId()!, {
        attendance_session_id: payload.sessionId,
        reason: payload.reason,
      }),
    onSuccess: () => {
      toast.success(t("Edit request sent", "تم إرسال طلب التعديل"));
      queryClient.invalidateQueries({ queryKey: ["correction-requests"] });
    },
    onError: () => toast.error(t("Couldn't send the request.", "تعذّر إرسال الطلب.")),
  });

  const handleSubmitEditRequest = (reason: string) => {
    if (!requestTarget) return;
    requestMutation.mutate({ sessionId: requestTarget.id, reason });
    setRequestedIds((prev) =>
      prev.includes(requestTarget.id) ? prev : [...prev, requestTarget.id],
    );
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
              "Frontend cohort, today. Admins make changes; you can request one with a reason.",
              "دفعة الفرونت إند، اليوم. يعدّلها المسؤولون؛ ويمكنك طلب تعديل مع ذكر السبب."
            )}
          </p>
        </div>

        <div className="w-1/4">
          <Btn
            type="secondary"
            LinkLabel={t("Export CSV", "تصدير CSV")}
            ico={<Download className="w-4 h-4" />}
            onClick={() =>
              setCsvModalText(buildMentorAttendanceCsvText(records))
            }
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

      <CsvReadyModal
        open={csvModalText !== null}
        csvText={csvModalText ?? ""}
        fileName={`attendance-mentor.csv`}
        onClose={() => setCsvModalText(null)}
      />
    </section>
  );
}
