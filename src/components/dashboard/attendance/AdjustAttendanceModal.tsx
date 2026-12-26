import { useState } from "react";
import { X } from "lucide-react";
import type {
  AdminAttendanceRecord,
  AttendanceStatus,
} from "@/types/dashboard/attendance";
import { useSettings } from "@/context/SettingsContext";
import { ATTENDANCE_STATUS_LABELS } from "@/i18n/dashboardStrings";

interface AdjustAttendanceModalProps {
  record: AdminAttendanceRecord | null;
  onClose: () => void;
  onSave: (id: string, nextStatus: AttendanceStatus, nextNote: string) => void;
}

// The corrections API accepts only these statuses (no pending_review / upcoming).
const STATUS_OPTIONS = ["on_time", "late", "absent", "partial", "excused"] as const;
type CorrectableStatus = (typeof STATUS_OPTIONS)[number];

export default function AdjustAttendanceModal({
  record,
  onClose,
  onSave,
}: AdjustAttendanceModalProps) {
  const { t, language } = useSettings();

  const [status, setStatus] = useState<CorrectableStatus>("on_time");
  const [note, setNote] = useState("");

  // Sync the form with the record being edited (render-adjust, no effect).
  const [prevRecord, setPrevRecord] = useState(record);
  if (record !== prevRecord) {
    setPrevRecord(record);
    if (record) {
      setStatus(
        (STATUS_OPTIONS as readonly string[]).includes(record.status)
          ? (record.status as CorrectableStatus)
          : "on_time",
      );
      setNote(record.note ?? "");
    }
  }

  if (!record) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-5 shadow-xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-text-ink">{t("Adjust attendance", "تعديل الحضور")}</h2>
            <p className="text-xs text-text-sub">
              {record.memberName} · {record.team}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close modal", "إغلاق النافذة")}
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] dark:bg-white/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!note.trim()) return; // the API requires a reason
            onSave(record.id, status, note.trim());
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-ink">{t("Status", "الحالة")}</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as CorrectableStatus)}
              className="w-full h-10 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
            >
              {STATUS_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {ATTENDANCE_STATUS_LABELS[language][value] ?? value}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-ink">{t("Reason (required)", "السبب (مطلوب)")}</label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("Reason for manual adjustment...", "سبب التعديل اليدوي...")}
              className="w-full rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary p-3 text-sm text-text-ink placeholder:text-text-sub focus:outline-none focus:border-[#2589f5]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-xl border border-[#e2e8f0] dark:border-white/15 text-xs font-medium text-text-ink hover:bg-[#f8fafc] dark:bg-white/5 cursor-pointer"
            >{t("Cancel", "إلغاء")}</button>
            <button
              type="submit"
              disabled={!note.trim()}
              className="h-9 px-4 rounded-xl bg-[#2589f5] text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >{t("Save changes", "حفظ التغييرات")}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
