import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import MentorAttendanceStats from "@/components/dashboard/mentor/attendance/MentorAttendanceStats";
import MentorAttendanceTable from "@/components/dashboard/mentor/attendance/MentorAttendanceTable";
import ReviewRequestModal from "@/components/dashboard/attendance/ReviewRequestModal";
import {
  buildMentorAttendanceCsvText,
  computeMentorAttendanceStats,
  INITIAL_STUDENTS_ATTENDANCE,
} from "@/constants/dashboard/mentor/attendanceMentorData";
import type { MentorStudentAttendanceRecord } from "@/types/dashboard/attendance";
import CsvReadyModal from "@/components/dashboard/admin/attendance/CsvReadyModal";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";

export default function MentorStudentsAttendancePage() {
  const { t } = useSettings();
  const [records, setRecords] = useState(INITIAL_STUDENTS_ATTENDANCE);
  const [requestTarget, setRequestTarget] =
    useState<MentorStudentAttendanceRecord | null>(null);
  const [csvModalText, setCsvModalText] = useState<string | null>(null);

  const stats = useMemo(() => computeMentorAttendanceStats(records), [records]);

  const handleSubmitEditRequest = () => {
    if (!requestTarget) return;
    setRecords((prev) =>
      prev.map((row) =>
        row.id === requestTarget.id ? { ...row, editRequested: true } : row,
      ),
    );
    setRequestTarget(null);
  };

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
              "دفعة الفرونت إند، اليوم. الأدمن بيعدلوا؛ وأنت تقدر تطلب تعديل بسبب."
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
