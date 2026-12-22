import { useSettings } from "@/context/SettingsContext";
import type { PunctualityDayBar } from "@/types/dashboard/admin/adminOverview";

interface PunctualityChartCardProps {
  data: PunctualityDayBar[];
}

export default function PunctualityChartCard({ data }: PunctualityChartCardProps) {
  const { t } = useSettings();

  return (
    <section className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 flex flex-col justify-start gap-6 h-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-text-ink">
          {t("Punctuality, last 14 days", "الالتزام بالمواعيد، آخر 14 يوم")}
        </h2>

        <div className="flex items-center gap-4 text-xs text-text-sub">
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

      <div className="grid grid-cols-14 gap-1 sm:gap-3 items-end h-56 pt-4 border-b border-[#e2e8f0] dark:border-white/15">
        {data.map((bar) => (
          <div
              key={bar.dayLabel}
              title={`${bar.dayLabel}: ${bar.onTime}% on time, ${bar.late}% late, ${bar.absent}% absent`}
              className="h-full flex flex-col justify-end rounded-t-sm overflow-hidden g divide-y divide-white"
            >
            <div
              style={{ height: `${bar.absent}%` }}
              className="w-full rounded-xs bg-[#b91c1c]"
            />
            <div
              style={{ height: `${bar.late}%` }}
              className="w-full rounded-xs bg-[#92400e]"
            />
            <div
              style={{ height: `${bar.onTime}%` }}
              className="w-full rounded-xs bg-[#2589f5]"
            />
          </div>
        ))}
      </div>
    </section>
  );
}