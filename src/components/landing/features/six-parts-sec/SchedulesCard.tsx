import { Calendar } from "lucide-react";
import { SIX_PARTS_DATA } from "@/constants/landing/Features";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

export default function SchedulesCard() {
  const { schedules } = useSiteSection("features", "sixParts", SIX_PARTS_DATA);

  return (
    <div className="rounded-2xl border border-[#e6e8f0] dark:border-white/10 bg-bg-secondary p-5 flex flex-col justify-between space-y-5 shadow-2xs">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-bg-primary text-[#16a34a] flex items-center justify-center">
            <Calendar className="w-3.5 h-3.5" />
          </span>
          <h3 className="text-sm font-bold text-text-ink">{schedules.title}</h3>
        </div>
        <p className="text-[11px] text-text-sub">{schedules.subtitle}</p>
      </div>

      <div className="space-y-2 pt-2">
        <div className="relative h-16 grid grid-cols-7 gap-2">
          {schedules.blocks.map((block, idx) => (
            <div
              key={`${block.id}-${idx}`}
              className="relative h-full flex justify-center"
            >
              {block.colorClass && (
                <span
                  className={`absolute ${block.topClass} w-5 rounded-sm ${block.heightClass} ${block.colorClass}`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2 text-center">
          {schedules.blocks.map((block, idx) => (
            <span
              key={`${block.day}-label-${idx}`}
              className="text-[10px] font-medium text-text-sub"
            >
              {block.day}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
