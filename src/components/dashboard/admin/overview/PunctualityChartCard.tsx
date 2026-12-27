import { useSettings } from "@/context/useSettings";
import OverviewCardState from "@/components/dashboard/admin/overview/OverviewCardState";
import type { PunctualityDayBar } from "@/types/dashboard/admin/adminOverview";

interface PunctualityChartCardProps {
  data: PunctualityDayBar[];
  rangeLabel?: string;
  isLoading?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
}

export default function PunctualityChartCard({
  data,
  rangeLabel,
  isLoading = false,
  errorMessage,
  onRetry,
}: PunctualityChartCardProps) {
  const { t } = useSettings();
  const visibleData = data.slice(-14);

  return (
    <section className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 flex flex-col justify-start gap-6 h-full">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-text-ink">
              {t("Punctuality, 14-day trend", "الالتزام بالمواعيد، اتجاه 14 يوم")}
            </h2>
            {rangeLabel && <p className="mt-1 text-[11px] text-text-sub" dir="ltr">{rangeLabel}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-text-sub">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#2589f5]" />
              {t("On time", "في الموعد")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#92400e]" />
              {t("Late", "متأخر")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#b91c1c]" />
              {t("Absent", "غائب")}
            </span>
          </div>
        </div>
      </div>

      <OverviewCardState
        isLoading={isLoading}
        errorMessage={errorMessage}
        onRetry={onRetry}
        isEmpty={visibleData.length === 0}
        emptyMessage={t("No punctuality data for this range.", "لا توجد بيانات التزام لهذه الفترة.")}
        className="h-56 flex flex-col justify-center"
      >
        <div
          style={{
            gridTemplateColumns: `repeat(${visibleData.length}, minmax(0, 1fr))`,
          }}
          className="grid gap-1 sm:gap-2.5 items-end h-56 pt-4 border-b border-[#e2e8f0] dark:border-white/15"
        >
          {visibleData.map((bar, index) => {
            const total = (bar.onTime ?? 0) + (bar.late ?? 0) + (bar.absent ?? 0);
            const onTimePct = total > 0 ? (bar.onTime / total) * 100 : 0;
            const latePct = total > 0 ? (bar.late / total) * 100 : 0;
            const absentPct = total > 0 ? (bar.absent / total) * 100 : 0;

            return (
              <div
                key={bar.date || `${bar.dayLabel}-${index}`}
                title={`${bar.dayLabel}: ${bar.onTime} on time, ${bar.late} late, ${bar.absent} absent`}
                className="h-full flex flex-col justify-end rounded-t-sm overflow-hidden divide-y divide-white/20 dark:divide-bg-secondary"
              >
                <div style={{ height: `${absentPct}%` }} className="w-full bg-[#b91c1c]" />
                <div style={{ height: `${latePct}%` }} className="w-full bg-[#92400e]" />
                <div style={{ height: `${onTimePct}%` }} className="w-full bg-[#2589f5]" />
              </div>
            );
          })}
        </div>
      </OverviewCardState>
    </section>
  );
}
