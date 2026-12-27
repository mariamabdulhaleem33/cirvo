import { useState } from "react";
import { ArchiveX, Check, LoaderCircle, X } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import { ATTENDANCE_STATUS_LABELS } from "@/i18n/dashboardStrings";
import type { CorrectReviewedAttendancePayload } from "@/services/overview.service";
import type { AttendanceStatus } from "@/types/dashboard/attendance";
import type { ReviewItem } from "@/types/dashboard/admin/adminOverview";

const STATUS_OPTIONS: CorrectReviewedAttendancePayload["status"][] = [
  "on_time",
  "late",
  "absent",
  "partial",
  "excused",
];

type ReviewMode = "correct" | "dismiss";

interface ReviewRequestModalProps {
  item: ReviewItem;
  onClose: () => void;
  onCorrect: (item: ReviewItem, status: CorrectReviewedAttendancePayload["status"], reason: string) => void;
  onDismiss: (item: ReviewItem, reason: string | null) => void;
  isCorrecting?: boolean;
  isDismissing?: boolean;
}

export default function ReviewRequestModal({
  item,
  onClose,
  onCorrect,
  onDismiss,
  isCorrecting = false,
  isDismissing = false,
}: ReviewRequestModalProps) {
  const { t, language } = useSettings();
  const initialStatus = STATUS_OPTIONS.includes(
    item.attendanceStatus as CorrectReviewedAttendancePayload["status"],
  )
    ? (item.attendanceStatus as CorrectReviewedAttendancePayload["status"])
    : "on_time";
  const [mode, setMode] = useState<ReviewMode>(item.attendanceId ? "correct" : "dismiss");
  const [status, setStatus] = useState<CorrectReviewedAttendancePayload["status"]>(initialStatus);
  const [reason, setReason] = useState("");
  const busy = isCorrecting || isDismissing;
  const currentStatus = item.attendanceStatus
    ? ATTENDANCE_STATUS_LABELS[language][item.attendanceStatus as AttendanceStatus] ?? item.attendanceStatus
    : "—";

  const timeLabel = (iso?: string) => {
    if (!iso) return null;
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  };
  const sessionTime = [timeLabel(item.startsAt), timeLabel(item.endsAt)].filter(Boolean).join(" – ");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
      onMouseDown={(event) => {
        if (!busy && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-request-title"
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-5 shadow-xl space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="review-request-title" className="text-lg font-bold text-text-ink">
              {t("Review attendance request", "مراجعة طلب الحضور")}
            </h2>
            <p className="mt-1 text-xs text-text-sub">
              {item.name} · {item.team}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label={t("Close modal", "إغلاق النافذة")}
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] dark:hover:bg-white/5 disabled:opacity-50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl bg-[#f8fafc] dark:bg-white/5 border border-[#edf1f7] dark:border-white/10 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-text-sub">{t("Schedule", "الجدول")}</p>
              <p className="mt-1 font-medium text-text-ink">{item.scheduleName || "—"}</p>
            </div>
            <div>
              <p className="text-text-sub">{t("Current status", "الحالة الحالية")}</p>
              <p className="mt-1 font-medium text-text-ink">{currentStatus}</p>
            </div>
            <div>
              <p className="text-text-sub">{t("Date", "التاريخ")}</p>
              <p className="mt-1 font-medium text-text-ink" dir="ltr">{item.date || "—"}</p>
            </div>
            <div>
              <p className="text-text-sub">{t("Session time", "وقت الجلسة")}</p>
              <p className="mt-1 font-medium text-text-ink">{sessionTime || "—"}</p>
            </div>
          </div>
          <div className="border-t border-[#e8ecf5] dark:border-white/10 pt-3">
            <p className="text-[11px] font-medium text-text-sub">{t("Requester’s reason", "سبب صاحب الطلب")}</p>
            <p className="mt-1 text-xs leading-relaxed text-text-ink break-words">
              {item.reason || item.note || "—"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 rounded-xl bg-[#f1f5f9] dark:bg-white/5 p-1 gap-1">
          <button
            type="button"
            disabled={!item.attendanceId || busy}
            onClick={() => setMode("correct")}
            className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              mode === "correct"
                ? "bg-white dark:bg-bg-secondary text-text-ink shadow-xs"
                : "text-text-sub hover:text-text-ink"
            }`}
          >
            {t("Correct attendance", "تصحيح الحضور")}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setMode("dismiss")}
            className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer disabled:opacity-45 ${
              mode === "dismiss"
                ? "bg-white dark:bg-bg-secondary text-text-ink shadow-xs"
                : "text-text-sub hover:text-text-ink"
            }`}
          >
            {t("Dismiss request", "إغلاق الطلب")}
          </button>
        </div>

        {!item.attendanceId && (
          <p role="alert" className="rounded-xl bg-[#fff7ed] dark:bg-orange-500/10 p-3 text-xs text-[#9a3412] dark:text-orange-300">
            {t(
              "This request has no attendance record to correct. You can only dismiss it.",
              "الطلب غير مرتبط بسجل حضور يمكن تصحيحه؛ يمكنك إغلاقه فقط.",
            )}
          </p>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (busy) return;
            if (mode === "correct") {
              if (!item.attendanceId || !reason.trim()) return;
              onCorrect(item, status, reason.trim());
            } else {
              onDismiss(item, reason.trim() || null);
            }
          }}
          className="space-y-4"
        >
          {mode === "correct" && (
            <div className="space-y-1.5">
              <label htmlFor="review-status" className="block text-xs font-medium text-text-ink">
                {t("Corrected status", "الحالة بعد التصحيح")}
              </label>
              <select
                id="review-status"
                value={status}
                disabled={busy}
                onChange={(event) =>
                  setStatus(event.target.value as CorrectReviewedAttendancePayload["status"])
                }
                className="w-full h-10 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
              >
                {STATUS_OPTIONS.map((value) => (
                  <option key={value} value={value}>
                    {ATTENDANCE_STATUS_LABELS[language][value] ?? value}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="review-reason" className="block text-xs font-medium text-text-ink">
              {mode === "correct"
                ? t("Admin reason (required)", "سبب الأدمن (مطلوب)")
                : t("Dismissal reason (optional)", "سبب الإغلاق (اختياري)")}
            </label>
            <textarea
              id="review-reason"
              rows={3}
              maxLength={500}
              value={reason}
              disabled={busy}
              onChange={(event) => setReason(event.target.value)}
              placeholder={
                mode === "correct"
                  ? t("Explain the audited correction…", "اكتب سبب التصحيح للمراجعة والتدقيق…")
                  : t("Why is no correction needed?…", "لماذا لا يحتاج السجل إلى تصحيح؟…")
              }
              className="w-full rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary p-3 text-sm text-text-ink placeholder:text-text-sub focus:outline-none focus:border-[#2589f5] disabled:opacity-60"
            />
            <p className="text-end text-[10px] text-text-sub tabular-nums">{reason.length}/500</p>
          </div>

          <p className="text-[11px] leading-relaxed text-text-sub">
            {mode === "correct"
              ? t(
                  "Saving the correction resolves this request automatically and refreshes all attendance totals.",
                  "حفظ التصحيح يغلق الطلب تلقائيًا ويحدّث كل أرقام الحضور.",
                )
              : t(
                  "Dismissing closes the request without changing the attendance status.",
                  "الإغلاق ينهي الطلب دون تغيير حالة الحضور.",
                )}
          </p>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="h-9 px-4 rounded-xl border border-[#e2e8f0] dark:border-white/15 text-xs font-medium text-text-ink hover:bg-[#f8fafc] dark:hover:bg-white/5 disabled:opacity-50 cursor-pointer"
            >
              {t("Cancel", "إلغاء")}
            </button>
            <button
              type="submit"
              disabled={busy || (mode === "correct" && (!item.attendanceId || !reason.trim()))}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                mode === "correct" ? "bg-[#2589f5] hover:bg-[#1876dc]" : "bg-[#64748b] hover:bg-[#475569]"
              }`}
            >
              {busy ? (
                <LoaderCircle className="w-4 h-4 animate-spin" />
              ) : mode === "correct" ? (
                <Check className="w-4 h-4" />
              ) : (
                <ArchiveX className="w-4 h-4" />
              )}
              {mode === "correct"
                ? t("Save correction", "حفظ التصحيح")
                : t("Dismiss request", "إغلاق الطلب")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
