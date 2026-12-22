import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import AdjustAttendanceModal from "@/components/dashboard/attendance/AdjustAttendanceModal";
import AdminAttendanceTable from "@/components/dashboard/admin/attendance/AdminAttendanceTable";
import AttendanceFiltersBar from "@/components/dashboard/admin/attendance/AttendanceFiltersBar";
import AttendanceSummaryGrid from "@/components/dashboard/admin/attendance/AttendanceSummaryGrid";
import {
  buildAttendanceCsvText,
  INITIAL_ATTENDANCE_RECORDS,
} from "@/constants/dashboard/admin/attendanceAdminData";
import type {
  AdminAttendanceRecord,
  AttendanceStatus,
  AttendanceTeam,
} from "@/types/dashboard/attendance";
import Btn from "@/components/ui/Btn";
import CsvReadyModal from "@/components/dashboard/admin/attendance/CsvReadyModal";
import { useSettings } from "@/context/SettingsContext";

export default function AdminAttendancePage() {
  const { t } = useSettings();
  const [records, setRecords] = useState<AdminAttendanceRecord[]>(
    INITIAL_ATTENDANCE_RECORDS,
  );
  const [selectedDate, setSelectedDate] = useState("2026-01-21");
  const [teamFilter, setTeamFilter] = useState<"all" | AttendanceTeam>("all");
  const [roleFilter, setRoleFilter] = useState<"all" | "mentor" | "student">(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<"all" | AttendanceStatus>(
    "all",
  );
  const [editingRecord, setEditingRecord] =
    useState<AdminAttendanceRecord | null>(null);
  const [csvModalText, setCsvModalText] = useState<string | null>(null);

  const counts = useMemo(() => {
    return records.reduce<Record<AttendanceStatus, number>>(
      (acc, item) => {
        acc[item.status] += 1;
        return acc;
      },
      {
        on_time: 0,
        late: 0,
        absent: 0,
        partial: 0,
        excused: 0,
        pending_review: 0,
      },
    );
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((item) => {
      if (teamFilter !== "all" && item.team !== teamFilter) return false;
      if (roleFilter !== "all" && item.role !== roleFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      return true;
    });
  }, [records, teamFilter, roleFilter, statusFilter]);

  const handleSaveAdjust = (
    id: string,
    nextStatus: AttendanceStatus,
    nextNote: string,
  ) => {
    setRecords((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, status: nextStatus, note: nextNote } : row,
      ),
    );
    setEditingRecord(null);
  };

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
            onClick={() =>
              setCsvModalText(buildAttendanceCsvText(filteredRecords))
            }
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
      <CsvReadyModal
        open={csvModalText !== null}
        csvText={csvModalText ?? ""}
        fileName={`attendance.csv`}
        onClose={() => setCsvModalText(null)}
      />
    </section>
  );
}
