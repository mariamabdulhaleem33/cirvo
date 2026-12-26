import { useState } from "react";
import { X } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

export interface ReportRecipient {
  id: string;
  email?: string;
  daily_summary?: boolean;
  weekly_summary?: boolean;
  alerts?: boolean;
}

interface EmailScheduleModalProps {
  open: boolean;
  recipients: ReportRecipient[];
  submitting?: boolean;
  removingId?: string | null;
  onClose: () => void;
  /** frequency maps to the recipient's daily_summary / weekly_summary flags. */
  onSchedule: (payload: { frequency: "daily" | "weekly"; recipients: string }) => void;
  onRemove: (id: string) => void;
}

const inputCls =
  "w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]";

export default function EmailScheduleModal({
  open,
  recipients,
  submitting = false,
  removingId,
  onClose,
  onSchedule,
  onRemove,
}: EmailScheduleModalProps) {
  const { t } = useSettings();

  const [frequency, setFrequency] = useState<"daily" | "weekly">("weekly");
  const [emails, setEmails] = useState("");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emails.trim() || submitting) return;
    onSchedule({ frequency, recipients: emails.trim() });
    setEmails("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-xl rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">{t("Email schedule", "جدولة البريد")}</h2>
            <p className="text-sm text-text-sub">{t("Send this report automatically.", "إرسال هذا التقرير تلقائيًا.")}</p>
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

        {recipients.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-text-ink">{t("Current recipients", "المستلمون الحاليون")}</p>
            <ul className="space-y-1.5">
              {recipients.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#eef2f7] dark:border-white/10 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-text-ink truncate">{r.email}</p>
                    <p className="text-[11px] text-text-sub">
                      {[
                        r.daily_summary ? t("daily", "يومي") : null,
                        r.weekly_summary ? t("weekly", "أسبوعي") : null,
                        r.alerts ? t("alerts", "تنبيهات") : null,
                      ]
                        .filter(Boolean)
                        .join(" · ") || t("no emails", "بدون رسائل")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(r.id)}
                    disabled={removingId === r.id}
                    className="text-[11px] font-medium text-[#dc2626] dark:text-[#f87171] hover:underline cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    {t("Remove", "حذف")}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-ink">{t("Frequency", "التكرار")}</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as "daily" | "weekly")}
              className={inputCls}
            >
              <option value="daily">{t("Daily summary", "الملخص اليومي")}</option>
              <option value="weekly">{t("Weekly summary", "الملخص الأسبوعي")}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-ink">{t("Recipients", "المستلمون")}</label>
            <input
              type="text"
              value={emails}
              onChange={(e) => setEmails(e.target.value)}
              placeholder="name@company.com, ops@company.com"
              className={inputCls}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-sm font-medium text-text-ink hover:bg-[#f8fafc] dark:bg-white/5 cursor-pointer"
            >{t("Close", "إغلاق")}</button>
            <button
              type="submit"
              disabled={!emails.trim() || submitting}
              className="h-10 px-5 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >{submitting ? t("Saving…", "جاري الحفظ…") : t("Schedule report", "جدولة التقرير")}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
