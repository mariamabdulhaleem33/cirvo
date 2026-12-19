import { OVERVIEW_META } from "@/constants/dashboard/admin/overviewData";
import type { TeamFilter } from "@/types/dashboard/admin/adminOverview";

interface OverviewHeaderBarProps {
  selectedTeam: TeamFilter;
  onSelectTeam: (team: TeamFilter) => void;
  expectedMembers: number;
}

export default function OverviewHeaderBar({
  selectedTeam,
  onSelectTeam,
  expectedMembers,
}: OverviewHeaderBarProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-text-ink">
          {OVERVIEW_META.greeting}
        </h1>
        <p className="text-xs sm:text-sm text-text-sub">
          {OVERVIEW_META.dateLine} · {expectedMembers} members expected today
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {OVERVIEW_META.teams.map((team) => {
          const active = selectedTeam === team;
          const label = team === "all" ? "All teams" : team;

          return (
            <button
              key={team}
              type="button"
              onClick={() => onSelectTeam(team)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-bg-primary text-[#3730a3] border border-[#6366f1]"
                  : "text-text-sub hover:text-text-ink hover:bg-[#f1f5f9]"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}