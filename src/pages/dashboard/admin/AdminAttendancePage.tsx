import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import AdjustAttendanceModal from "@/components/dashboard/attendance/AdjustAttendanceModal";
import AdminAttendanceTable from "@/components/dashboard/admin/attendance/AdminAttendanceTable";
import AttendanceFiltersBar from "@/components/dashboard/admin/attendance/AttendanceFiltersBar";
import AttendanceSummaryGrid from "@/components/dashboard/admin/attendance/AttendanceSummaryGrid";
import { useAttendanceDashboardQuery, useAttendanceQuery, useMembersQuery } from "@/hooks/queries/useOrgQueries";
import { attendanceService } from "@/services/attendance.service";
import { getSavedOrgId } from "@/lib/auth";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import type { ApiAttendanceSession } from "@/types/api";
import type {
  AdminAttendanceRecord,
  AttendanceStatus,
  AttendanceTeam,
} from "@/types/dashboard/attendance";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";
import { TablePageSkeleton } from "@/components/dashboard/skeletons";

export default function AdminAttendancePage() {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();
  const todayIso = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const attendanceQuery = useAttendanceQuery({ from: selectedDate, to: selectedDate });
  const dashboardQuery = useAttendanceDashboardQuery({ from: selectedDate, to: selectedDate });
  const membersQuery = useMembersQuery();

  const teamByMembership = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of membersQuery.data?.data ?? []) {
      const team = (m.teams as { name?: string }[] | undefined)?.[0]?.name ?? "—";
      map.set(m.id, team);
    }
    return map;
  }, [membersQuery.data]);

  const teamOptions = useMemo(
    () => [...new Set([...teamByMembership.values()])].filter((v) => v !== "—"),
    [teamByMembership],
  );

  const records = useMemo<AdminAttendanceRecord[]>(() => {
    const timeFmt = (iso?: string | null) =>
      iso
        ? new Date(iso).toLocaleTimeString(language === "ar" ? "ar-EG" : "en-US", {
            hour: "numeric",
            minute: "2-digit",
          })
        : null;
    return (attendanceQuery.data?.data ?? []).map((s: ApiAttendanceSession) => {
      const mid = s.membership?.id ?? "";
      const name = s.membership?.name ?? s.membership?.user?.name ?? "—";
      const scheduledSeconds =
        s.starts_at && s.ends_at
          ? Math.max(1, (new Date(s.ends_at).getTime() - new Date(s.starts_at).getTime()) / 1000)
          : 1;
      const connected = s.connected_seconds ?? 0;
      const hours = Math.floor(connected / 3600);
      const mins = Math.round((connected % 3600) / 60);
      const status = (s.status ?? "pending_review") as AdminAttendanceRecord["status"];
      return {
        // Upcoming sessions have no attendance_session_id yet — fall back to the
        // scheduled session id and mark them as not correctable.
        id: s.attendance_session_id ?? s.scheduled_session_id ?? s.id ?? mid,
        adjustable: s.attendance_session_id != null && status !== "upcoming",
        memberName: name,
        initials: initialsOf(name),
        avatarBg: avatarColorOf(mid || name),
        role: (s.membership?.role === "mentor" ? "mentor" : "student") as "mentor" | "student",
        team: teamByMembership.get(mid) ?? "—",
        scheduled: `${timeFmt(s.starts_at) ?? "—"} – ${timeFmt(s.ends_at) ?? "—"}`,
        firstJoin: timeFmt(s.first_join_at),
        countedLatenessMin: Math.round((s.counted_late_seconds ?? 0) / 60),
        connectedLabel: hours > 0 ? `${hours}h ${mins}m` : `${mins}m`,
        connectedRatio: Math.min(1, connected / scheduledSeconds),
        disconnects: s.disconnect_count ?? 0,
        status,
      };
    });
  }, [attendanceQuery.data, teamByMembership, language]);
  const [teamFilter, setTeamFilter] = useState<"all" | AttendanceTeam>("all");
  const [roleFilter, setRoleFilter] = useState<"all" | "mentor" | "student">(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<"all" | AttendanceStatus>(
    "all",
  );
  const [editingRecord, setEditingRecord] =
    useState<AdminAttendanceRecord | null>(null);

  // Prefer the authoritative dashboard totals; fall back to counting the
  // loaded rows while the dashboard request is in flight.
  const counts = useMemo<Record<AttendanceStatus, number>>(() => {
    const totals = (
      dashboardQuery.data?.data as
        | { totals?: Record<string, number | null> }
        | undefined
    )?.totals;
    const fromRows = records.reduce<Record<AttendanceStatus, number>>(
      (acc, item) => {
        acc[item.status] = (acc[item.status] ?? 0) + 1;
        return acc;
      },
      {} as Record<AttendanceStatus, number>,
    );
    const pick = (key: AttendanceStatus) =>
      totals?.[key] ?? fromRows[key] ?? 0;
    return {
      on_time: pick("on_time"),
      late: pick("late"),
      absent: pick("absent"),
      partial: pick("partial"),
      excused: pick("excused"),
      pending_review: pick("pending_review"),
      upcoming: pick("upcoming"),
    };
  }, [dashboardQuery.data, records]);

  const filteredRecords = useMemo(() => {
    return records.filter((item) => {
      if (teamFilter !== "all" && item.team !== teamFilter) return false;
      if (roleFilter !== "all" && item.role !== roleFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      return true;
    });
  }, [records, teamFilter, roleFilter, statusFilter]);

  const correctMutation = useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: string; reason: string }) =>
      attendanceService.correct(getSavedOrgId()!, id, { status, reason }),
    onSuccess: () => {
      toast.success(t("Attendance adjusted", "اتعدّل الحضور"));
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-dashboard"] });
    },
    onError: () => toast.error(t("Couldn't save the adjustment.", "تعذّر حفظ التعديل.")),
  });

  const handleSaveAdjust = (
    id: string,
    nextStatus: AttendanceStatus,
    nextNote: string,
  ) => {
    correctMutation.mutate({ id, status: nextStatus, reason: nextNote });
    setEditingRecord(null);
  };

  if (attendanceQuery.isLoading) {
    return <TablePageSkeleton />;
  }

  return (
    <section className="space-y-6 w-full">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
            {t("Today’s attendance", "حضور اليوم")}
          </h1>
          <p className="text-sm text-text-sub">
            {t(
              "Statuses are final only after each session and its verification window end.",
              "الحالات نهائية فقط بعد انتهاء كل جلسة ونافذة التحقق الخاصة بها."
            )}
          </p>
        </div>
        <div className="w-full sm:w-auto sm:min-w-44">
          <Btn
            type="secondary"
            LinkLabel={t("Export CSV", "تصدير CSV")}
            ico={<Download className="w-4 h-4" />}
            onClick={() => {
              const orgId = getSavedOrgId();
              if (!orgId) return;
              window.open(
                `${attendanceService.exportUrl(orgId)}?from=${selectedDate}&to=${selectedDate}`,
                "_blank",
                "noopener",
              );
            }}
          />
        </div>
      </div>

      <AttendanceSummaryGrid
        counts={counts}
        activeStatus={statusFilter}
        onToggleStatus={(status) =>
          setStatusFilter((prev) => (prev === status ? "all" : status))
        }
      />

      <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-4 sm:p-5 space-y-4">
        <AttendanceFiltersBar
          teamOptions={teamOptions}
          selectedDate={selectedDate}
          teamFilter={teamFilter}
          roleFilter={roleFilter}
          statusFilter={statusFilter}
          onDateChange={setSelectedDate}
          onTeamChange={setTeamFilter}
          onRoleChange={setRoleFilter}
          onStatusChange={setStatusFilter}
        />

        <div className="min-w-0 overflow-x-auto">
          <AdminAttendanceTable
            records={filteredRecords}
            onAdjust={setEditingRecord}
          />
        </div>
      </div>

      <AdjustAttendanceModal
        record={editingRecord}
        onClose={() => setEditingRecord(null)}
        onSave={handleSaveAdjust}
      />
    </section>
  );
}
