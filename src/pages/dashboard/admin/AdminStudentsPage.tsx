import { useMemo, useState } from "react";
import { Download, Plus } from "lucide-react";
import CsvReadyModal from "@/components/dashboard/admin/attendance/CsvReadyModal";
import InviteMembersModal from "@/components/dashboard/admin/members/InviteMembersModal";
import StudentDetailDrawer from "@/components/dashboard/admin/students/StudentDetailDrawer";
import StudentsDirectoryTable from "@/components/dashboard/admin/students/StudentsDirectoryTable";
import StudentsStatsCards from "@/components/dashboard/admin/students/StudentsStatsCards";
import {
  buildStudentsCsvText,
  INITIAL_STUDENTS_DIRECTORY,
} from "@/constants/dashboard/admin/studentsDirectoryData";
import type {
  StudentDirectoryRecord,
  StudentTrackFilter,
} from "@/types/dashboard/admin/studentsDirectory";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";

export default function AdminStudentsPage() {
  const { t } = useSettings();
  const [students, setStudents] = useState<StudentDirectoryRecord[]>(
    INITIAL_STUDENTS_DIRECTORY,
  );
  const [selectedId, setSelectedId] = useState<string>(
    INITIAL_STUDENTS_DIRECTORY[0].id,
  );
  const [trackFilter, setTrackFilter] = useState<StudentTrackFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [csvModalText, setCsvModalText] = useState<string | null>(null);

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

  const handleInviteStudents = ({
    phones,
    team,
  }: {
    phones: string[];
    team: string;
  }) => {
    const cohort = team === "Backend" || team === "UI/UX" ? team : "Frontend";
    const added: StudentDirectoryRecord[] = phones.map((mobile, idx) => ({
      id: `stu-inv-${Date.now()}-${idx}`,
      name: `Invited Student ${idx + 1}`,
      initials: `S${idx + 1}`,
      avatarBg: "#4f46e5",
      mobile,
      cohort,
      mentor: "Omar Haddad",
      attendanceRate: 100,
      lateCount: 0,
      status: "on_track",
      joinedLabel: "Dec 21, 2026",
      lastSeenLabel: "Invited",
      connectedHours: 0,
      lastFourWeeks: INITIAL_STUDENTS_DIRECTORY[0].lastFourWeeks,
    }));
    setStudents((prev) => [...added, ...prev]);
  };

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
        onInvite={handleInviteStudents}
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
