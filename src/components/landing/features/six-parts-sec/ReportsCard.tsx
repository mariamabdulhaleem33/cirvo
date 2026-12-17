import { BarChart2 } from "lucide-react";
import { SIX_PARTS_DATA } from "@/constants/landing/Features";

export default function ReportsCard() {
  const { reports } = SIX_PARTS_DATA;

  return (
    <div className="rounded-2xl border border-[#e6e8f0] bg-bg-secondary p-5 flex-1 flex flex-col justify-between space-y-4 shadow-2xs">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-[#eef2ff] text-[#4356d6] flex items-center justify-center">
            <BarChart2 className="w-3.5 h-3.5" />
          </span>
          <h3 className="text-sm font-bold text-text-ink">{reports.title}</h3>
        </div>
        <p className="text-[11px] text-text-sub">{reports.subtitle}</p>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-text-ink">
              {reports.metric}
            </span>
            <span className="text-[11px] font-semibold text-[#16a34a]">
              {reports.delta}
            </span>
          </div>
          <p className="text-[10px] text-text-sub mt-0.5">{reports.caption}</p>
        </div>

        <div className="grid grid-cols-8 items-end gap-2 h-16 pt-1">
          {reports.bars.map((pct, idx) => (
            <div key={idx} className="h-full flex items-end justify-center">
              <span
                style={{ height: `${pct}%` }}
                className={`w-full max-w-6 rounded-sm ${
                  idx === reports.bars.length - 1
                    ? "bg-[#1e3a8a]"
                    : "bg-[#3b82f6]"
                }`}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}