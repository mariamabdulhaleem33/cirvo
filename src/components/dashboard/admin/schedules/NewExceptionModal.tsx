import { useState } from "react";
import { X } from "lucide-react";
import type { ScheduleTargetOption } from "./NewScheduleModal";
import { useSettings } from "@/context/SettingsContext";

export type ExceptionKind = "holiday" | "leave" | "absence";

export interface NewExceptionPayload {
  kind: ExceptionKind;
  membershipId: string | null;
  startsOn: string;
  endsOn: string;
  reason: string;
}

interface NewExceptionModalProps {
  open: boolean;
  submitting?: boolean;
  memberOptions: ScheduleTargetOption[];
  onClose: () => void;
  onCreate: (payload: NewExceptionPayload) => void;
}

const inputCls =
  "w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]";

export default function NewExceptionModal({
  open,
  submitting = false,
  memberOptions,
  onClose,
  onCreate,
}: NewExceptionModalProps) {
  const { t } = useSettings();

  const [kind, setKind] = useState<ExceptionKind>("holiday");
  const [membershipId, setMembershipId] = useState("");
  const [startsOn, setStartsOn] = useState("");
  const [endsOn, setEndsOn] = useState("");
  const [reason, setReason] = useState("");

  // Reset every time the modal opens — render-adjust pattern.
  const [prevOpen, setPrevOpen] = useState(false);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setKind("holiday");
      setMembershipId("");
      setStartsOn("");
      setEndsOn("");
      setReason("");
    }
  }

  if (!open) return null;

  const needsMember = kind !== "holiday";
  const isValid =
    startsOn !== "" &&
    (endsOn === "" || endsOn >= startsOn) &&
    (!needsMember || membershipId !== "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || submitting) return;
    onCreate({
      kind,
      membershipId: needsMember ? membershipId : null,
      startsOn,
      endsOn: endsOn || startsOn,
      reason: reason.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">{t("Add exception", "إضافة استثناء")}</h2>
            <p className="text-sm text-text-sub">
              {t(
                "Affected sessions become “Excused”.",
                "الجلسات المتأثرة تصبح «بعذر».",
              )}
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
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-ink">{t("Type", "النوع")}</label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as ExceptionKind)}
              className={inputCls}
            >
              <option value="holiday">{t("Holiday (whole organization)", "إجازة (المؤسسة كلها)")}</option>
              <option value="leave">{t("Leave (one member)", "إجازة (عضو واحد)")}</option>
              <option value="absence">{t("Approved absence (one member)", "غياب بعذر (عضو واحد)")}</option>
            </select>
          </div>

          {needsMember && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">{t("Member", "العضو")}</label>
              <select
                value={membershipId}
                onChange={(e) => setMembershipId(e.target.value)}
                className={inputCls}
              >
                <option value="">{t("Select…", "اختاري…")}</option>
                {memberOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">{t("From", "من")}</label>
              <input
                type="date"
                value={startsOn}
                onChange={(e) => setStartsOn(e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">{t("To (optional)", "إلى (اختياري)")}</label>
              <input
                type="date"
                value={endsOn}
                min={startsOn || undefined}
                onChange={(e) => setEndsOn(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-ink">{t("Reason (optional)", "السبب (اختياري)")}</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
              className={inputCls}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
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
              {submitting ? t("Saving…", "جاري الحفظ…") : t("Add exception", "إضافة الاستثناء")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
