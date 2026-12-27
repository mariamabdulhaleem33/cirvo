import { useState } from "react";
import { LoaderCircle, X } from "lucide-react";
import { useSettings } from "@/context/useSettings";

interface ReviewRequestModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  onSubmit: (reason: string) => void;
  isSubmitting?: boolean;
}

export default function ReviewRequestModal({
  open,
  title,
  subtitle,
  onClose,
  onSubmit,
  isSubmitting = false,
}: ReviewRequestModalProps) {
  const { t } = useSettings();

  const [reason, setReason] = useState("");

  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (!open) setReason("");
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-5 shadow-xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-base font-bold text-text-ink">{title}</h2>
            {subtitle && <p className="text-xs text-text-sub">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label={t("Close modal", "إغلاق النافذة")}
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] dark:bg-white/5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (isSubmitting || !reason.trim()) return;
            onSubmit(reason.trim());
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-ink">{t("Reason", "السبب")}</label>
            <textarea
              rows={3}
              required
              maxLength={500}
              disabled={isSubmitting}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t("Explain why this attendance record should be reviewed...", "اشرح لماذا يجب مراجعة سجل الحضور هذا...")}
              className="w-full rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary p-3 text-sm text-text-ink placeholder:text-text-sub focus:outline-none focus:border-[#2589f5]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-9 px-4 rounded-xl border border-[#e2e8f0] dark:border-white/15 text-xs font-medium text-text-ink hover:bg-[#f8fafc] dark:bg-white/5 cursor-pointer disabled:opacity-50"
            >{t("Cancel", "إلغاء")}</button>
            <button
              type="submit"
              disabled={isSubmitting || !reason.trim()}
              className="inline-flex h-9 items-center gap-1.5 px-4 rounded-xl bg-[#2589f5] text-xs font-semibold text-white hover:opacity-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting && <LoaderCircle className="w-4 h-4 animate-spin" />}
              {isSubmitting ? t("Sending…", "جارٍ الإرسال…") : t("Send request", "إرسال الطلب")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
