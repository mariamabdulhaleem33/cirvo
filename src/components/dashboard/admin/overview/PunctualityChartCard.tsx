import type { PunctualityDayBar } from "@/types/dashboard/admin/adminOverview";

interface PunctualityChartCardProps {
  data: PunctualityDayBar[];
}

export default function PunctualityChartCard({ data }: PunctualityChartCardProps) {
  return (
    <section className="rounded-2xl bg-white border border-[#e8ecf5] p-6 flex flex-col justify-start gap-6 h-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-text-ink">
          Punctuality, last 14 days
        </h2>

        <div className="flex items-center gap-4 text-xs text-text-sub">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#2589f5]" />
            On time
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#92400e]" />
            Late
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#b91c1c]" />
            Absent
          </span>
        </div>
      </div>

      <div className="grid grid-cols-14 gap-2 sm:gap-3 items-end h-56 pt-4 border-b border-[#e2e8f0]">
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