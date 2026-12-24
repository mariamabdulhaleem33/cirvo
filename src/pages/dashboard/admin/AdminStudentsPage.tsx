import { useMemo, useState } from "react";
import { Download, Plus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import CsvReadyModal from "@/components/dashboard/admin/attendance/CsvReadyModal";
import InviteMembersModal from "@/components/dashboard/admin/members/InviteMembersModal";
import StudentDetailDrawer from "@/components/dashboard/admin/students/StudentDetailDrawer";
import StudentsDirectoryTable from "@/components/dashboard/admin/students/StudentsDirectoryTable";
import StudentsStatsCards from "@/components/dashboard/admin/students/StudentsStatsCards";
import { buildStudentsCsvText } from "@/constants/dashboard/admin/studentsDirectoryData";
import type {
  StudentDirectoryRecord,
  StudentTrackFilter,
  WeekCellState,
} from "@/types/dashboard/admin/studentsDirectory";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";
import { useAttendanceQuery, useMembersQuery, useTeamsQuery } from "@/hooks/queries/useOrgQueries";
import { membersService } from "@/services/directory.service";
import { getSavedOrgId } from "@/lib/auth";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import type { ApiAttendanceSession } from "@/types/api";
import { useNow } from "@/hooks/useNow";
import { TablePageSkeleton } from "@/components/dashboard/skeletons";

const COUNTED_STATUSES = new Set(["on_time", "late", "partial", "excused"]);
const LATE_STATUSES = new Set(["late", "partial"]);

function lastFourWeeksOf(sessions: ApiAttendanceSession[]): WeekCellState[][] {
  // 4 rows (oldest → newest week) × 7 days, statuses by local_date
  const byDate = new Map<string, WeekCellState>();
  for (const s of sessions) {
    const d = (s.local_date ?? s.date ?? "").slice(0, 10);
    if (!d) continue;
    const st = (s.status ?? "") as string;
    byDate.set(
      d,
      st === "on_time" || st === "excused" ? "on_time" : LATE_STATUSES.has(st) ? "late" : st === "absent" ? "absent" : "none",
    );
  }
  const today = new Date();
  const rows: WeekCellState[][] = [];
  for (let w = 3; w >= 0; w--) {
    const row: WeekCellState[] = [];
    for (let d = 6; d >= 0; d--) {
      const day = new Date(today);
      day.setDate(today.getDate() - (w * 7 + d));
      const key = day.toISOString().slice(0, 10);
      row.push(byDate.get(key) ?? "none");
    }
    rows.push(row);
  }
  return rows;
}

function relativeDayLabel(iso: string | null | undefined, lang: "en" | "ar"): string {
  if (!iso) return "—";
  const date = new Date(iso);
  const days = Math.floor((Date.now() - date.getTime()) / 86400000);
  if (days <= 0) return lang === "ar" ? "اليوم" : "Today";
  if (days === 1) return lang === "ar" ? "أمس" : "Yesterday";
  return date.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", { month: "short", day: "numeric" });
}

export default function AdminStudentsPage() {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string>("");
  const [trackFilter, setTrackFilter] = useState<StudentTrackFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [csvModalText, setCsvModalText] = useState<string | null>(null);

  const membersQuery = useMembersQuery({ role: "student" });
  const teamsQuery = useTeamsQuery();
  const now = useNow();
  const attendanceQuery = useAttendanceQuery({
    from: new Date(now - 29 * 86400000).toISOString().slice(0, 10),
    to: new Date(now).toISOString().slice(0, 10),
  });

  const teams = useMemo(
    () => (teamsQuery.data?.data ?? []).map((team) => team.name),
    [teamsQuery.data],
  );

  const students = useMemo<StudentDirectoryRecord[]>(() => {
    const sessions = attendanceQuery.data?.data ?? [];
    const byMembership = new Map<string, ApiAttendanceSession[]>();
    for (const s of sessions) {
      const mid = (s.membership as { id?: string } | null | undefined)?.id;
      if (!mid) continue;
      if (!byMembership.has(mid)) byMembership.set(mid, []);
      byMembership.get(mid)!.push(s);
    }

    return (membersQuery.data?.data ?? []).map((m) => {
      const mine = byMembership.get(m.id) ?? [];
      const countable = mine.filter((s) => COUNTED_STATUSES.has(s.status ?? "") || s.status === "absent");
      const attended = mine.filter((s) => COUNTED_STATUSES.has(s.status ?? ""));
      const rate = countable.length ? Math.round((attended.length / countable.length) * 100) : 100;
      const connectedHours = Math.round(
        mine.reduce((sum, s) => sum + (s.connected_seconds ?? 0), 0) / 3600,
      );
      const name = m.user?.name ?? "—";
      return {
        id: m.id,
        name,
        initials: initialsOf(name),
        avatarBg: avatarColorOf(m.id, m.user?.avatar?.color),
        mobile: m.user?.phone ?? "—",
        cohort: (m.teams as { name?: string }[] | undefined)?.[0]?.name ?? "—",
        mentor: "—",
        attendanceRate: rate,
        lateCount: mine.filter((s) => LATE_STATUSES.has(s.status ?? "")).length,
        status: rate >= 80 ? "on_track" : "below_min",
        joinedLabel: m.created_at
          ? new Date(m.created_at).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "—",
        lastSeenLabel: relativeDayLabel(m.last_seen_at as string | null | undefined, language),
        connectedHours,
        lastFourWeeks: lastFourWeeksOf(mine),
      };
    });
  }, [membersQuery.data, attendanceQuery.data, language]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (trackFilter !== "all" && s.cohort !== trackFilter) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.cohort.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [students, trackFilter, searchQuery]);

  const selectedStudent = useMemo(
    () =>
      students.find((s) => s.id === selectedId) ?? filteredStudents[0] ?? null,
    [students, selectedId, filteredStudents],
  );

  const stats = useMemo(() => {
    const total = students.length;
    const avgAttendance = total
      ? Math.round(
          students.reduce((sum, s) => sum + s.attendanceRate, 0) / total,
        )
      : 0;
    const belowMinimum = students.filter((s) => s.attendanceRate < 80).length;
    const lateThisWeek = students.reduce((sum, s) => sum + s.lateCount, 0);
    return { total, avgAttendance, belowMinimum, lateThisWeek };
  }, [students]);

  const inviteMutation = useMutation({
    mutationFn: async ({ phones }: { phones: string[]; team: string }) => {
      const orgId = getSavedOrgId()!;
      await Promise.all(
        phones.map((phone) =>
          membersService.create(orgId, {
            name: phone,
            phone: phone.replace(/\s+/g, ""),
            role: "student",
          }),
        ),
      );
    },
    onSuccess: () => {
      toast.success(t("Invitations sent", "تم إرسال الدعوات"));
      queryClient.invalidateQueries({ queryKey: ["members"] });
    },
    onError: () => toast.error(t("Couldn't send the invitations.", "تعذّر إرسال الدعوات.")),
  });

  if (membersQuery.isLoading) {
    return <TablePageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
            {t("Students", "الطلاب")}          </h1>
          <p className="text-sm text-text-sub">
            {t("Finished recordings upload to Google Drive automatically.", "التسجيلات المنتهية تترفع على Google Drive تلقائيًا.")}
          </p>
        </div>

        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-2.5 w-full sm:w-auto sm:min-w-90">
          <div className="min-w-0">
            <Btn
              type="main"
              label={t("Invite students", "ادعُ طلابًا")}
              ico={<Plus className="w-4 h-4" />}
              onClick={() => setInviteOpen(true)}
            />
          </div>

          <div className="min-w-0">
            <Btn
              type="secondary"
              LinkLabel={t("Export CSV", "تصدير CSV")}
              ico={<Download className="w-4 h-4" />}
              onClick={() =>
                setCsvModalText(buildStudentsCsvText(filteredStudents))
              }
            />
          </div>
        </div>
      </div>

      <StudentsStatsCards {...stats} />

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-5">
        <div className="min-w-0 overflow-x-auto">
          <StudentsDirectoryTable
            students={filteredStudents}
            selectedId={selectedStudent?.id ?? ""}
            onSelect={(s) => setSelectedId(s.id)}
            trackFilter={trackFilter}
            onTrackFilterChange={setTrackFilter}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            tracks={teams}
          />
        </div>

        <StudentDetailDrawer
          student={selectedStudent}
          onOpenReport={(s) => setCsvModalText(buildStudentsCsvText([s]))}
          onSendMessage={(s) => console.info("Message student:", s.id)}
        />
      </div>

      <InviteMembersModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvite={({ phones, team }) => inviteMutation.mutate({ phones, team })}
        teams={teams}
      />

      <CsvReadyModal
        open={csvModalText !== null}
        csvText={csvModalText ?? ""}
        fileName="students-directory.csv"
        onClose={() => setCsvModalText(null)}
      />
    </section>
  );
}
