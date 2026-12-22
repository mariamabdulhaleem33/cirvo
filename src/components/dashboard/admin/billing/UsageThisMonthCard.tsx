import type { UsageMetric } from "@/types/dashboard/admin/billing";
import { useSettings } from "@/context/SettingsContext";

interface UsageThisMonthCardProps {
  metrics: UsageMetric[];
}

export default function UsageThisMonthCard({
  metrics,
}: UsageThisMonthCardProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 sm:p-6 space-y-5">
      <h2 className="text-sm font-bold text-text-ink">{t("Usage this month", "استخدام هذا الشهر")}</h2>

      <div className="space-y-4">
        {metrics.map((metric) => (
          <div key={metric.id} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-text-ink">{metric.label}</span>
              <span className="text-text-sub tabular-nums">
                {metric.valueLabel}
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-[#e2e8f0] dark:bg-white/10 overflow-hidden">
              <div
                style={{ width: `${metric.percentage}%` }}
                className="h-full rounded-full bg-linear-to-r from-[#6c63ff] via-[#2589f5] to-[#06b6d4]"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}