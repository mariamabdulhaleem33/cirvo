import { Calendar } from "lucide-react";
import { SIX_PARTS_DATA } from "@/constants/landing/Features";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

export default function SmartAttendanceCard() {
  const { smartAttendance } = useSiteSection("features", "sixParts", SIX_PARTS_DATA);

  return (
    <div className="rounded-2xl border border-[#e6e8f0] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 space-y-4 shadow-2xs">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-[#eef2ff] dark:bg-[#4356d6]/20 text-[#4356d6] dark:text-[#8b9aff] flex items-center justify-center">
            <Calendar className="w-3.5 h-3.5" />
          </span>
          <h3 className="text-sm font-bold text-text-ink">
            {smartAttendance.title}
          </h3>
        </div>
        <p className="text-[11px] text-text-sub">{smartAttendance.subtitle}</p>
      </div>

      <div className="relative ps-4 space-y-3 before:content-[''] before:absolute before:start-1.25 before:top-2 before:bottom-2 before:w-px before:bg-[#e2e8f0] dark:before:bg-white/10">
        {smartAttendance.rows.map((row) => (
          <div
            key={row.id}
            className="relative flex items-start justify-between gap-3 text-[11px]"
          >
            <span
              aria-hidden="true"
              className={`absolute -start-4 top-1 w-2 h-2 rounded-full ring-2 ring-white dark:ring-bg-secondary ${row.dotClass}`}
            />
            <span className="text-text-ink font-medium leading-snug max-w-45">
              {row.label}
            </span>
            <span className="text-[10px] text-text-sub shrink-0">
              {row.time}
            </span>
          </div>
        ))}
      </div>

      <div className="pt-0.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e7f7ef] dark:bg-[#178754]/20 px-2.5 py-0.5 text-[10px] font-medium text-[#178754] dark:text-[#4ade80]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#178754]" />
          {smartAttendance.badge}
        </span>
      </div>
    </div>
  );
}
