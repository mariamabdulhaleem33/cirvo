import type { MentorAttendanceStats } from "@/types/dashboard/attendance";

interface MentorAttendanceStatsProps {
  stats: MentorAttendanceStats;
}

export default function MentorAttendanceStats({
  stats,
}: MentorAttendanceStatsProps) {
  const cards = [
    { label: "Present", value: String(stats.present), sub: `of ${stats.total}` },
    { label: "Late", value: String(stats.late) },
    { label: "Absent", value: String(stats.absent) },
    { label: "Avg. connected", value: stats.avgConnected },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 space-y-2"
        >
          <p className="text-xs font-medium text-text-sub">{card.label}</p>
          <p className="text-2xl font-bold text-text-ink tabular-nums">
            {card.value}
          </p>
          {card.sub && (
            <p className="text-xs font-medium text-[#059669]">{card.sub}</p>
          )}
        </div>
      ))}
    </div>
  );
}
