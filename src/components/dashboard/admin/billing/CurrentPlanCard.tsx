import { useState } from "react";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";


interface CurrentPlanCardProps {
  planTitle: string;
  planSubtitle: string;
  hasPaymentMethod: boolean;
  paymentsEnabled: boolean;
  cancelAtPeriodEnd: boolean;
  /** Localized "ends on …" date, shown with the cancel/resume state. */
  periodEndLabel?: string;
  busy?: boolean;
  onAddPaymentMethod: () => void;
  onComparePlans: () => void;
  onCancelSubscription: () => void;
  onResumeSubscription: () => void;
}

export default function CurrentPlanCard({
  planTitle,
  planSubtitle,
  hasPaymentMethod,
  paymentsEnabled,
  cancelAtPeriodEnd,
  periodEndLabel,
  busy,
  onAddPaymentMethod,
  onComparePlans,
  onCancelSubscription,
  onResumeSubscription,
}: CurrentPlanCardProps) {
  const { t } = useSettings();
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  return (
    <div className="rounded-3xl bg-linear-to-br from-[#0f172a] via-[#10253f] to-[#0e7490] p-6 sm:p-7 text-white flex flex-col justify-between gap-6">
      <div className="space-y-2">
        <p className="text-xs font-medium text-slate-300">{t("Current plan", "الخطة الحالية")}</p>
        <h2 className="text-2xl font-bold tracking-tight">{planTitle}</h2>
        <p className="text-xs text-slate-300">
          {planSubtitle}
        </p>
        {cancelAtPeriodEnd && (
          <p className="text-xs font-medium text-amber-300">
            {periodEndLabel
              ? t(
                  `Your subscription ends on ${periodEndLabel}.`,
                  `سينتهي اشتراكك في ${periodEndLabel}.`,
                )
              : t(
                  "Your subscription will be canceled at the end of the current period.",
                  "سيُلغى اشتراكك في نهاية الفترة الحالية.",
                )}
          </p>
        )}
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 items-center gap-3">
          <Btn
            type="main"
            label={hasPaymentMethod ? t("Update payment method", "حدّث وسيلة الدفع") : t("Add payment method", "أضف وسيلة دفع")}
            onClick={onAddPaymentMethod}
            disabled={!paymentsEnabled || busy}
            width="w-auto px-5"
          />

          <button
            type="button"
            onClick={onComparePlans}
            className="h-10 px-5 rounded-lg border border-white/25 bg-transparent text-sm font-medium text-white hover:bg-white/10 transition-colors cursor-pointer"
          >{t("Compare plans", "قارن الخطط")}</button>
        </div>

        {!paymentsEnabled && (
          <p className="text-[11px] text-slate-300">
            {t(
              "Online payments aren't enabled yet — contact support to change your plan.",
              "الدفع الإلكتروني غير مفعّل بعد — تواصلي مع الدعم لتغيير خطتك.",
            )}
          </p>
        )}

        {cancelAtPeriodEnd ? (
          <button
            type="button"
            onClick={onResumeSubscription}
            disabled={busy}
            className="text-xs font-medium text-emerald-300 hover:text-emerald-200 underline underline-offset-4 disabled:opacity-50 cursor-pointer"
          >
            {t("Resume subscription", "استئناف الاشتراك")}
          </button>
        ) : confirmingCancel ? (
          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-200">
              {t("Cancel at the end of the current period?", "إلغاء الاشتراك في نهاية الفترة الحالية؟")}
            </span>
            <button
              type="button"
              onClick={() => {
                setConfirmingCancel(false);
                onCancelSubscription();
              }}
              disabled={busy}
              className="font-semibold text-rose-300 hover:text-rose-200 disabled:opacity-50 cursor-pointer"
            >
              {t("Yes, cancel", "نعم، إلغاء")}
            </button>
            <button
              type="button"
              onClick={() => setConfirmingCancel(false)}
              disabled={busy}
              className="text-slate-300 hover:text-white disabled:opacity-50 cursor-pointer"
            >
              {t("Keep plan", "الاحتفاظ بالخطة")}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingCancel(true)}
            disabled={busy}
            className="text-xs font-medium text-slate-300 hover:text-rose-300 underline underline-offset-4 disabled:opacity-50 cursor-pointer"
          >
            {t("Cancel subscription", "إلغاء الاشتراك")}
          </button>
        )}
      </div>
    </div>
  );
}
