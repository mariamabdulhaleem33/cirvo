import { useState } from "react";
import { Clock, Minus, Plus, X } from "lucide-react";
import type { NewSchedulePayload } from "@/types/dashboard/schedules";
import { useSettings } from "@/context/SettingsContext";

export interface ScheduleTargetOption {
  id: string;
  label: string;
}

export interface ScheduleFormInitial {
  kind: "weekly" | "one_off";
  targetType: "member" | "team";
  targetId: string;
  title: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  graceMinutes: number;
  breakMinutes: number;
  minAttendance: string;
  timezone: string;
  days: number[];
}

interface NewScheduleModalProps {
  open: boolean;
  /** create = POST /schedules, edit = PUT /schedules/{id} (kind/target locked). */
  mode?: "create" | "edit";
  initial?: ScheduleFormInitial | null;
  submitting?: boolean;
  memberOptions: ScheduleTargetOption[];
  teamOptions: ScheduleTargetOption[];
  onClose: () => void;
  onCreate: (payload: NewSchedulePayload & { reason?: string }) => void;
}

/** Grid is Saturday-first; the API wants ISO weekdays (1 = Monday … 7 = Sunday). */
const WEEK_DAYS = [
  { label: "Sat", ar: "السبت", apiDay: 6 },
  { label: "Sun", ar: "الأحد", apiDay: 7 },
  { label: "Mon", ar: "الاثنين", apiDay: 1 },
  { label: "Tue", ar: "الثلاثاء", apiDay: 2 },
  { label: "Wed", ar: "الأربعاء", apiDay: 3 },
  { label: "Thu", ar: "الخميس", apiDay: 4 },
  { label: "Fri", ar: "الجمعة", apiDay: 5 },
];

const inputCls =
  "w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]";

export default function NewScheduleModal({
  open,
  mode = "create",
  initial = null,
  submitting = false,
  memberOptions,
  teamOptions,
  onClose,
  onCreate,
}: NewScheduleModalProps) {
  const { t } = useSettings();
  const isEdit = mode === "edit";

  const [kind, setKind] = useState<"weekly" | "one_off">("weekly");
  const [targetType, setTargetType] = useState<"member" | "team">("member");
  const [targetId, setTargetId] = useState("");
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startTime, setStartTime] = useState("18:00");
  const [endTime, setEndTime] = useState("22:00");
  const [graceMinutes, setGraceMinutes] = useState(10);
  const [breakMinutes, setBreakMinutes] = useState(0);
  const [minAttendance, setMinAttendance] = useState("");
  const [timezone, setTimezone] = useState("");
  const [selectedDays, setSelectedDays] = useState<number[]>([6, 1, 2, 4]);
  const [reason, setReason] = useState("");

  // (Re)seed the form every time the modal opens — render-adjust pattern.
  const [prevOpen, setPrevOpen] = useState(false);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setKind(initial?.kind ?? "weekly");
      setTargetType(initial?.targetType ?? "member");
      setTargetId(initial?.targetId ?? "");
      setTitle(initial?.title ?? "");
      setStartDate(initial?.startDate ?? "");
      setEndDate(initial?.endDate ?? "");
      setStartTime(initial?.startTime ?? "18:00");
      setEndTime(initial?.endTime ?? "22:00");
      setGraceMinutes(initial?.graceMinutes ?? 10);
      setBreakMinutes(initial?.breakMinutes ?? 0);
      setMinAttendance(initial?.minAttendance ?? "");
      setTimezone(initial?.timezone ?? "");
      setSelectedDays(initial?.days ?? [6, 1, 2, 4]);
      setReason("");
    }
  }

  if (!open) return null;

  const targetOptions = targetType === "member" ? memberOptions : teamOptions;

  const toggleDay = (apiDay: number) => {
    setSelectedDays((prev) =>
      prev.includes(apiDay) ? prev.filter((d) => d !== apiDay) : [...prev, apiDay],
    );
  };

  const isValid =
    title.trim().length > 0 &&
    (isEdit || targetId !== "") &&
    startDate !== "" &&
    startTime !== "" &&
    endTime !== "" &&
    endTime > startTime &&
    (kind === "one_off" || selectedDays.length > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || submitting) return;
    const minAtt = parseInt(minAttendance, 10);
    onCreate({
      kind,
      target: { type: targetType, id: targetId },
      title: title.trim(),
      startDate,
      endDate: kind === "weekly" ? endDate : "",
      startTime,
      endTime,
      graceMinutes,
      breakMinutes,
      minAttendanceMinutes:
        !Number.isNaN(minAtt) && minAtt >= 1 ? Math.min(1440, minAtt) : null,
      timezone,
      days: kind === "weekly" ? [...selectedDays].sort((a, b) => a - b) : [],
      ...(isEdit ? { reason: reason.trim() || undefined } : {}),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">
              {isEdit ? t("Edit schedule", "تعديل الجدول") : t("New schedule", "جدول جديد")}
            </h2>
            <p className="text-sm text-text-sub">
              {kind === "weekly"
                ? t("Repeats every week until you change it.", "يتكرر كل أسبوع حتى تغيره.")
                : t("A one-off extra session on a single date.", "جلسة إضافية لمرة واحدة في تاريخ محدد.")}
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

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Kind */}
          {!isEdit && (
          <div className="inline-flex w-full rounded-xl border border-[#dce3ef] dark:border-white/15 bg-[#f8fafc] dark:bg-white/5 p-1 text-xs font-medium">
            {(["weekly", "one_off"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={`flex-1 h-8 rounded-lg transition-colors cursor-pointer ${
                  kind === k
                    ? "bg-white dark:bg-bg-secondary text-text-ink shadow-xs"
                    : "text-text-sub hover:text-text-ink"
                }`}
              >
                {k === "weekly" ? t("Weekly", "أسبوعي") : t("One-off session", "جلسة لمرة واحدة")}
              </button>
            ))}
          </div>
          )}

          {/* Target — create only (the API moves nobody on update) */}
          {!isEdit && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">{t("Schedule for", "الجدول لـ")}</label>
              <select
                value={targetType}
                onChange={(e) => {
                  setTargetType(e.target.value as "member" | "team");
                  setTargetId("");
                }}
                className={inputCls}
              >
                <option value="member">{t("A member", "عضو")}</option>
                <option value="team">{t("A team", "فريق")}</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">
                {targetType === "member" ? t("Member", "العضو") : t("Team", "الفريق")}
              </label>
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className={inputCls}
              >
                <option value="">{t("Select…", "اختاري…")}</option>
                {targetOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          )}

          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-ink">{t("Name", "الاسم")}</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              placeholder={t("e.g. Frontend cohort", "مثال: مجموعة الفرونت إند")}
              className={inputCls}
            />
          </div>

          {/* Times */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">{t("Start", "البداية")}</label>
              <div className="relative">
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className={`${inputCls} pe-9`}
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
                  className={`${inputCls} pe-9`}
                />
                <Clock className="w-4 h-4 text-text-sub pointer-events-none absolute end-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">
                {kind === "one_off" ? t("Date", "التاريخ") : t("Starts on", "يبدأ في")}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={inputCls}
              />
            </div>
            {kind === "weekly" && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-ink">
                  {t("Ends on (optional)", "ينتهي في (اختياري)")}
                </label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => setEndDate(e.target.value)}
                  className={inputCls}
                />
              </div>
            )}
          </div>

          {/* Days (weekly only) */}
          {kind === "weekly" && (
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              {WEEK_DAYS.map((day) => {
                const checked = selectedDays.includes(day.apiDay);
                return (
                  <label
                    key={day.apiDay}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-text-ink cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDay(day.apiDay)}
                      className="h-4 w-4 rounded accent-[#2563eb]"
                    />
                    {t(day.label, day.ar)}
                  </label>
                );
              })}
            </div>
          )}

          {/* Numbers + timezone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">
                {t("Grace period (min)", "فترة السماح (دقيقة)")}
              </label>
              <div className="flex items-center justify-between h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 px-3">
                <button
                  type="button"
                  onClick={() => setGraceMinutes((m) => Math.max(0, m - 5))}
                  className="p-1 text-text-sub hover:text-text-ink cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-medium text-text-ink tabular-nums">{graceMinutes}</span>
                <button
                  type="button"
                  onClick={() => setGraceMinutes((m) => Math.min(240, m + 5))}
                  className="p-1 text-text-sub hover:text-text-ink cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">
                {t("Break (min)", "الراحة (دقيقة)")}
              </label>
              <div className="flex items-center justify-between h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 px-3">
                <button
                  type="button"
                  onClick={() => setBreakMinutes((m) => Math.max(0, m - 5))}
                  className="p-1 text-text-sub hover:text-text-ink cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-medium text-text-ink tabular-nums">{breakMinutes}</span>
                <button
                  type="button"
                  onClick={() => setBreakMinutes((m) => Math.min(480, m + 5))}
                  className="p-1 text-text-sub hover:text-text-ink cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">
                {t("Min. attendance (min, optional)", "الحد الأدنى للحضور (دقيقة، اختياري)")}
              </label>
              <input
                type="number"
                min={1}
                max={1440}
                value={minAttendance}
                onChange={(e) => setMinAttendance(e.target.value)}
                placeholder={t("Server default", "افتراضي السيرفر")}
                className={inputCls}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">{t("Timezone", "المنطقة الزمنية")}</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className={inputCls}
              >
                <option value="">{t("Organization default", "افتراضي المؤسسة")}</option>
                <option value="Africa/Cairo">Africa/Cairo</option>
                <option value="Asia/Riyadh">Asia/Riyadh</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
          </div>

          {isEdit && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">
                {t("Reason for the change (optional)", "سبب التغيير (اختياري)")}
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={500}
                className={inputCls}
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-sm font-medium text-text-ink hover:bg-[#f8fafc] dark:bg-white/5 cursor-pointer"
            >
              {t("Cancel", "إلغاء")}
            </button>
            <button
              type="submit"
              disabled={!isValid || submitting}
              className="h-10 px-5 rounded-xl bg-button-gradient text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting
                ? t("Saving…", "جاري الحفظ…")
                : isEdit
                  ? t("Save changes", "حفظ التغييرات")
                  : t("Create schedule", "إنشاء الجدول")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
