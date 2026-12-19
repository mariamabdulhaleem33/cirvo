import type { TeamComparisonItem } from "@/types/dashboard/admin/adminOverview";

interface TeamsComparedCardProps {
  teams: TeamComparisonItem[];
}

export default function TeamsComparedCard({ teams }: TeamsComparedCardProps) {
  return (
    <section className="rounded-2xl bg-white border border-[#e8ecf5] p-6 flex flex-col justify-start gap-5 h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-text-ink">Teams compared</h2>
        <span className="text-xs text-text-sub">this week</span>
      </div>

      <div className="space-y-5">
        {teams.map((item) => (
          <div key={item.team} className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-text-ink">{item.team}</span>
              <span className="text-text-sub">
                <strong className="text-text-ink font-semibold">
                  {item.punctualPct}%
                </strong>{" "}
                punctual
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-[#e2e8f0] overflow-hidden">
              <div
                style={{ width: `${item.punctualPct}%` }}
                className={`h-full rounded-full bg-linear-to-r ${item.barGradient}`}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-[#f1f5f9] p-4">
        <p className="text-xs text-text-sub leading-relaxed">
          Connected time shows time connected to the office, not productive work.
        </p>
      </div>
    </section>
  );
}