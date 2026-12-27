import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, Plus } from "lucide-react";
import CsvReadyModal from "@/components/dashboard/admin/attendance/CsvReadyModal";
import StudentDetailDrawer from "@/components/dashboard/admin/students/StudentDetailDrawer";
import StudentsDirectoryTable from "@/components/dashboard/admin/students/StudentsDirectoryTable";
import StudentsStatsCards from "@/components/dashboard/admin/students/StudentsStatsCards";
import AddStudentModal, {
  type AddStudentPayload,
} from "@/components/dashboard/admin/students/AddStudentModal";
import StudentOnboardingResultModal from "@/components/dashboard/admin/students/StudentOnboardingResultModal";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import { buildStudentsCsvText } from "@/constants/dashboard/admin/studentsDirectoryData";
import type {
  StudentDirectoryRecord,
  StudentTrackFilter,
  WeekCellState,
} from "@/types/dashboard/admin/studentsDirectory";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/useSettings";
import { useAttendanceQuery, useMembersQuery, useTeamsQuery } from "@/hooks/queries/useOrgQueries";
import { membersService } from "@/services/directory.service";import { addStudentWithOnboarding } from "@/services/studentOnboarding/onboarding";
import { assignMemberToTeamSafely, findMemberForPendingTeam, readPendingStudentTeams, removePendingStudentTeam } from "@/services/studentOnboarding/teamQueue";
import { studentCreateErrorDetail } from "@/services/studentOnboarding/errors";
import type { PendingStudentTeam, StudentOnboardingResult } from "@/services/studentOnboarding/types";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { conversationsService } from "@/services/messaging.service";
import { getSavedOrgId } from "@/lib/auth";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import type { ApiAttendanceSession, ApiMembership } from "@/types/api";
import { useNow } from "@/hooks/useNow";
import { TablePageSkeleton, TableRowsSkeleton } from "@/components/dashboard/skeletons";

const COUNTED_STATUSES = new Set(["on_time", "late", "partial", "excused"]);
const LATE_STATUSES = new Set(["late", "partial"]);

function lastFourWeeksOf(sessions: ApiAttendanceSession[]): WeekCellState[][] {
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
  const [selectedId, setSelectedId] = useState<string>("");
  const [trackFilter, setTrackFilter] = useState<StudentTrackFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [csvModalText, setCsvModalText] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<StudentOnboardingResult | null>(null);
  const [pendingTeams, setPendingTeams] = useState<PendingStudentTeam[]>(() => {
    const orgId = getSavedOrgId();
    return orgId ? readPendingStudentTeams(orgId) : [];
  });
  const pendingTeamAttemptsRef = useRef(new Map<string, number>());
  const pendingTeamInFlightRef = useRef(new Set<string>());
  const [deletingStudent, setDeletingStudent] = useState<StudentDirectoryRecord | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const refreshPendingTeams = useCallback(() => {
    const orgId = getSavedOrgId();
    setPendingTeams(orgId ? readPendingStudentTeams(orgId) : []);
  }, []);

  useEffect(() => {
    const orgId = getSavedOrgId();
    if (!orgId || pendingTeams.length === 0) return;
    let cancelled = false;

    const fetchStudents = async (): Promise<ApiMembership[] | null> => {
      try {
        const res = await membersService.list(orgId, { role: "student" });
        return res.data ?? [];
      } catch {
        return null;
      }
    };

    const runReconcile = async () => {
      const members = await fetchStudents();
      if (!members || cancelled) return;

      for (const pending of pendingTeams) {
        const member = findMemberForPendingTeam(pending, members);
        if (!member || pendingTeamInFlightRef.current.has(pending.phone)) continue;
        const attempts = pendingTeamAttemptsRef.current.get(pending.phone) ?? 0;
        if (attempts >= 3) continue;

        pendingTeamAttemptsRef.current.set(pending.phone, attempts + 1);
        pendingTeamInFlightRef.current.add(pending.phone);

        void assignMemberToTeamSafely(orgId, pending.teamId, member.id).then(
          (outcome) => {
            pendingTeamInFlightRef.current.delete(pending.phone);
            if (cancelled) return;
            if (outcome.status === "assigned") {
              removePendingStudentTeam(orgId, pending.phone);
              refreshPendingTeams();
              queryClient.invalidateQueries({ queryKey: ["teams"] });
              queryClient.invalidateQueries({ queryKey: ["members"] });
              toast.success(
                language === "ar"
                  ? `تمت إضافة ${pending.studentName} للفريق بعد قبول الدعوة`
                  : `Added ${pending.studentName} to their team after invite acceptance`,
              );
            } else if (attempts + 1 >= 3) {
              toast.error(
                language === "ar"
                  ? `تعذّر إضافة ${pending.studentName} للفريق تلقائيًا — أضفه من صفحة الفرق.`
                  : `Couldn't auto-assign ${pending.studentName} to the team — add them from the Teams page.`,
              );
            }
          },
        );
      }
    };

    void runReconcile();
    const timer = window.setInterval(() => void runReconcile(), 20000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [pendingTeams, queryClient, refreshPendingTeams, language]);

  const addStudentMutation = useMutation({
    mutationFn: async (payload: AddStudentPayload) => {
      const orgId = getSavedOrgId();
      if (!orgId) {
        throw new Error(
          t("No active organization selected.", "لا توجد مؤسسة نشطة محددة."),
        );
      }

      const cachedTeam = payload.teamId
        ? (teamsQuery.data?.data ?? []).find((tm) => tm.id === payload.teamId)
        : undefined;
      const knownTeamMemberIds = Array.isArray(cachedTeam?.members)
        ? (cachedTeam.members as Array<{ id?: unknown } | string>)
            .map((member) =>
              typeof member === "string"
                ? member
                : typeof member?.id === "string"
                  ? member.id
                  : "",
            )
            .filter(Boolean)
        : undefined;

      return addStudentWithOnboarding({
        orgId,
        name: payload.name,
        phone: payload.phone,
        mode: payload.mode,
        ...(payload.teamId ? { teamId: payload.teamId } : {}),
        ...(cachedTeam?.name ? { teamName: cachedTeam.name } : {}),
        ...(knownTeamMemberIds ? { knownTeamMemberIds } : {}),
      });
    },
    onSuccess: (result) => {
      if (result.team.status === "failed") {
        toast.warning(
          t(
            "Onboarding step finished, but team assignment failed",
            "اكتملت الخطوة، لكن تعذّر إضافة الطالب للفريق",
          ),
        );
      } else if (result.link.status === "created") {
        toast.success(t("Student link is ready", "رابط الطالب جاهز"));
      } else {
        toast.success(t("Step finished — review details below", "اكتملت الخطوة — راجع التفاصيل بالأسفل"));
      }
      refreshPendingTeams();
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["teams"] });
      queryClient.invalidateQueries({ queryKey: ["access-links"] });
      setAddError(null);
      setAddOpen(false);
      setCreatedResult(result);
    },
    onError: (err: unknown) => {
      const detail = studentCreateErrorDetail(err);
      const msg =
        detail ??
        t(
          "Couldn't add the student. Check the phone number and your plan seats, then try again.",
          "تعذّر إضافة الطالب. راجع رقم الهاتف ومقاعد الخطة ثم حاول مجددًا.",
        );
      setAddError(msg);
      toast.error(msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (membershipId: string) =>
      membersService.update(getSavedOrgId()!, membershipId, {
        status: "deactivated",
      }),
    onSuccess: () => {
      toast.success(t("Student deleted", "تم حذف الطالب"));
      queryClient.invalidateQueries({ queryKey: ["members"] });
      setDeletingStudent(null);
      setSelectedId("");
    },
    onError: () =>
      toast.error(t("Couldn't delete the student.", "تعذّر حذف الطالب.")),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "active" | "suspended" }) =>
      membersService.update(getSavedOrgId()!, id, { status }),
    onSuccess: (_data, vars) => {
      toast.success(
        vars.status === "suspended"
          ? t("Student suspended", "تم إيقاف الطالب")
          : t("Student activated", "تم تفعيل الطالب"),
      );
      queryClient.invalidateQueries({ queryKey: ["members"] });
    },
    onError: () =>
      toast.error(t("Couldn't update the status.", "تعذّر تحديث الحالة.")),
  });

  const messageMutation = useMutation({
    mutationFn: (membershipId: string) =>
      conversationsService.create(getSavedOrgId()!, membershipId),
    onSuccess: (res) => {
      const conversationId = res.data.id;
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      navigate("/admin/messages", { state: { conversationId } });
    },
    onError: () =>
      toast.error(t("Couldn't open the chat.", "تعذّر فتح المحادثة.")),
  });

  const debouncedSearch = useDebouncedValue(searchQuery.trim(), 350);
  const membersQuery = useMembersQuery({
    role: "student",
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  });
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

    return (membersQuery.data?.data ?? [])
      .filter((m) => m.status !== "deactivated")
      .map((m) => {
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
        membershipStatus: m.status,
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
    return students.filter((s) => {
      if (trackFilter !== "all" && s.cohort !== trackFilter) return false;
      return true;
    });
  }, [students, trackFilter]);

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

  if (membersQuery.isLoading && !searchQuery) {
    return <TablePageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
            {t("Students", "الطلاب")}          </h1>
          <p className="text-sm text-text-sub">
            {t("Track every student's attendance and message them directly.", "تابع حضور كل طالب وراسله مباشرة.")}
          </p>
        </div>

        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-2.5 w-full sm:w-auto sm:min-w-90">
          <div className="min-w-0">
            <Btn
              type="main"
              label={t("Add student", "إضافة طالب")}
              ico={<Plus className="w-4 h-4" />}
              onClick={() => {
                setAddError(null);
                setAddOpen(true);
              }}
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
          {membersQuery.isLoading ? (
            <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-4">
              <TableRowsSkeleton rows={6} />
            </div>
          ) : (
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
          )}
        </div>

        <StudentDetailDrawer
          student={selectedStudent}
          onOpenReport={(s) => setCsvModalText(buildStudentsCsvText([s]))}
          onSendMessage={(s) => messageMutation.mutate(s.id)}
          onToggleStatus={(s) =>
            statusMutation.mutate({
              id: s.id,
              status: s.membershipStatus === "suspended" ? "active" : "suspended",
            })
          }
          isTogglingStatus={statusMutation.isPending}
          onActivate={(s) => statusMutation.mutate({ id: s.id, status: "active" })}
          onDelete={(st) => setDeletingStudent(st)}
        />
      </div>

      {addOpen && (
        <AddStudentModal
          teams={teamsQuery.data?.data ?? []}
          onClose={() => {
            setAddError(null);
            setAddOpen(false);
          }}
          onAdd={(payload) => {
            setAddError(null);
            addStudentMutation.mutate(payload);
          }}
          isSubmitting={addStudentMutation.isPending}
          submitError={addError}
        />
      )}

      {createdResult && (
        <StudentOnboardingResultModal
          result={createdResult}
          onPendingTeamChange={refreshPendingTeams}
          onClose={() => setCreatedResult(null)}
          onAddAnother={() => {
            setCreatedResult(null);
            setAddError(null);
            setAddOpen(true);
          }}
        />
      )}

      {deletingStudent && (
        <ConfirmDeleteModal
          title={t("Delete this student?", "حذف هذا الطالب؟")}
          description={t(
            `${deletingStudent.name} will be removed from the organization. Past attendance records are kept.`,
            `سيُزال ${deletingStudent.name} من المؤسسة. سجلات حضوره السابقة تبقى محفوظة.`,
          )}
          confirmLabel={t("Delete student", "حذف الطالب")}
          isDeleting={deleteMutation.isPending}
          onCancel={() => setDeletingStudent(null)}
          onConfirm={() => deleteMutation.mutate(deletingStudent.id)}
        />
      )}

      <CsvReadyModal
        open={csvModalText !== null}
        csvText={csvModalText ?? ""}
        fileName="students-directory.csv"
        onClose={() => setCsvModalText(null)}
      />
    </section>
  );
}
