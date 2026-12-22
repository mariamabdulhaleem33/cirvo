import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";


interface CurrentPlanCardProps {
  onAddPaymentMethod: () => void;
  onComparePlans: () => void;
}

export default function CurrentPlanCard({
  onAddPaymentMethod,
  onComparePlans,
}: CurrentPlanCardProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-3xl bg-linear-to-br from-[#0f172a] via-[#10253f] to-[#0e7490] p-6 sm:p-7 text-white flex flex-col justify-between gap-6">
      <div className="space-y-2">
        <p className="text-xs font-medium text-slate-300">{t("Current plan", "الخطة الحالية")}</p>
        <h2 className="text-2xl font-bold tracking-tight">{t("Academy, trial", "الأكاديمية، تجريبية")}</h2>
        <p className="text-xs text-slate-300">
          9 days left. Then $8 per seat per month.
        </p>
      </div>

      <div className="grid grid-cols-2 items-center gap-3">
        <Btn
          type="main"
          label={t("Add payment method", "أضف وسيلة دفع")}
          onClick={onAddPaymentMethod}
          width="w-auto px-5"
        />

        <button
          type="button"
          onClick={onComparePlans}
          className="h-10 px-5 rounded-lg border border-white/25 bg-transparent text-sm font-medium text-white hover:bg-white/10 transition-colors cursor-pointer"
        >{t("Compare plans", "قارن الخطط")}</button>
      </div>
    </div>
  );
}