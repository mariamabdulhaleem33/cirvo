import type { AttendanceKpiItem } from "@/types/dashboard/attendance";

interface AttendanceStatsGridProps {
  items: AttendanceKpiItem[];
}

export default function AttendanceStatsGrid({ items }: AttendanceStatsGridProps) {
  const colsClass =
    items.length === 5
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5"
      : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4";

  return (
    <div className={`grid ${colsClass} gap-4`}>
      {items.map((item) =>
        item.featured ? (
          <div
            key={item.id}
            className="rounded-2xl bg-[linear-gradient(120deg,#0b1021_0%,#0c1f33_48%,#0b4a5e_100%)] p-5 text-white flex flex-col justify-between min-h-30 min-w-0"
          >
            <p className="text-xs font-medium text-white/75">{item.label}</p>
            <p className="text-3xl font-bold tabular-nums">{item.value}</p>
            {item.note && (
              <p className="text-xs text-white/80">{item.note}</p>
            )}
          </div>
        ) : (
          <div
            key={item.id}
            className="rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 flex flex-col justify-between min-h-30 min-w-0"
          >
            <p className="text-xs font-medium text-text-sub">{item.label}</p>
            <p className="text-3xl font-bold text-text-ink tabular-nums">
              {item.value}
            </p>
            {item.note && (
              <p className="text-xs text-text-sub">{item.note}</p>
            )}
          </div>
        )
      )}
    </div>
  );
}
