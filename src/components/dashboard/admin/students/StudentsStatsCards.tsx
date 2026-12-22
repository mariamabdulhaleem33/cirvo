interface StudentsStatsCardsProps {
  total: number;
  avgAttendance: number;
  belowMinimum: number;
  lateThisWeek: number;
}

export default function StudentsStatsCards({
  total,
  avgAttendance,
  belowMinimum,
  lateThisWeek,
}: StudentsStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div className="rounded-2xl border border-[#e8ecf5] bg-[linear-gradient(120deg,#0b1021_0%,#0c1f33_48%,#0b4a5e_100%)] p-5 space-y-2">
        <p className="text-xs font-medium text-text-ink-light">Total students</p>
        <p className="text-3xl font-bold text-text-ink-light tabular-nums">{total}</p>
        <p className="text-xs text-text-ink-light">▲ 4 this month</p>
      </div>

      <div className="rounded-2xl border border-[#e8ecf5] bg-white p-5 space-y-2">
        <p className="text-xs font-medium text-text-sub">Avg. attendance</p>
        <p className="text-3xl font-bold text-text-ink tabular-nums">
          {avgAttendance}%
        </p>
        <p className="text-xs font-medium text-[#059669]">Minimum 80%</p>
      </div>

      <div className="rounded-2xl border border-[#e8ecf5] bg-white p-5 space-y-2">
        <p className="text-xs font-medium text-text-sub">Below minimum</p>
        <p className="text-3xl font-bold text-text-ink tabular-nums">
          {belowMinimum}
        </p>
        <p className="text-xs font-medium text-[#d97706]">Need follow-up</p>
      </div>

      <div className="rounded-2xl border border-[#e8ecf5] bg-white p-5 space-y-2">
        <p className="text-xs font-medium text-text-sub">
          Late arrivals this week
        </p>
        <p className="text-3xl font-bold text-text-ink tabular-nums">
          {lateThisWeek}
        </p>
        <p className="text-xs font-medium text-[#0d9488]">▼ 3 vs last week</p>
      </div>
    </div>
  );
}