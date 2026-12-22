import { useState } from "react";
import { Clock, Minus, Plus, X } from "lucide-react";
import type { NewSchedulePayload } from "@/types/dashboard/schedules";
import { useSettings } from "@/context/SettingsContext";

interface NewScheduleModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: NewSchedulePayload) => void;
}

const WEEK_DAYS = [
  { label: "Sat", ar: "السبت", index: 0 },
  { label: "Sun", ar: "الأحد", index: 1 },
  { label: "Mon", ar: "الاثنين", index: 2 },
  { label: "Tue", ar: "الثلاثاء", index: 3 },
  { label: "Wed", ar: "الأربعاء", index: 4 },
  { label: "Thu", ar: "الخميس", index: 5 },
  { label: "Fri", ar: "الجمعة", index: 6 },
];

export default function NewScheduleModal({
  open,
  onClose,
  onCreate,
}: NewScheduleModalProps) {
  const { t } = useSettings();

  const [title, setTitle] = useState("Frontend cohort");
  const [startTime, setStartTime] = useState("18:00");
  const [endTime, setEndTime] = useState("22:00");
  const [graceMinutes, setGraceMinutes] = useState(10);
  const [timezone, setTimezone] = useState("Africa/Cairo");
  const [selectedDays, setSelectedDays] = useState<number[]>([0, 2, 3, 5]);

  if (!open) return null;

  const toggleDay = (idx: number) => {
    setSelectedDays((prev) =>
      prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || selectedDays.length === 0) return;
    onCreate({
      title: title.trim(),
      startTime,
      endTime,
      graceMinutes,
      timezone,
      days: selectedDays,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-xl rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">{t("New schedule", "جدول جديد")}</h2>
            <p className="text-sm text-text-sub">{t("Repeats every week until you change it.", "يتكرر كل أسبوع حتى تغيره.")}</p>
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <select
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
          >
            <option value="Frontend cohort">Frontend cohort</option>
            <option value="Backend cohort">Backend cohort</option>
            <option value="UI/UX studio">UI/UX studio</option>
            <option value="Evening track">{t("Evening track", "تراك مسائي")}</option>
          </select>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">{t("Start", "البداية")}</label>
              <div className="relative">
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 pe-9 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
                />
                <Clock className="w-4 h-4 text-text-sub pointer-events-none absolute end-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">{t("End", "النهاية")}</label>
              <div className="relative">
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 pe-9 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
                />
                <Clock className="w-4 h-4 text-text-sub pointer-events-none absolute end-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">
                Grace period (min)
              </label>
              <div className="flex items-center justify-between h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 px-3">
                <button
                  type="button"
                  onClick={() => setGraceMinutes((m) => Math.max(0, m - 5))}
                  className="p-1 text-text-sub hover:text-text-ink cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-medium text-text-ink tabular-nums">
                  {graceMinutes}
                </span>
                <button
                  type="button"
                  onClick={() => setGraceMinutes((m) => Math.min(60, m + 5))}
                  className="p-1 text-text-sub hover:text-text-ink cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
            >
              <option value="Africa/Cairo">Africa/Cairo</option>
              <option value="Asia/Riyadh">Asia/Riyadh</option>
              <option value="UTC">UTC</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            {WEEK_DAYS.map((day) => {
              const checked = selectedDays.includes(day.index);
              return (
                <label
                  key={day.index}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-text-ink cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleDay(day.index)}
                    className="h-4 w-4 rounded accent-[#2563eb]"
                  />
                  {t(day.label, day.ar)}
                </label>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-sm font-medium text-text-ink hover:bg-[#f8fafc] dark:bg-white/5 cursor-pointer"
            >{t("Cancel", "إلغاء")}</button>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-button-gradient text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
            >{t("Create Schedule", "إنشاء جدول")}</button>
          </div>
        </form>
      </div>
    </div>
  );
}