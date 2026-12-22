import { useMemo } from "react";
import { OVERVIEW_META } from "@/constants/dashboard/admin/overviewData";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { formatReadableDate, toLocalIsoDate } from "@/lib/overviewDate";
import type { OverviewTeamOption } from "@/types/dashboard/admin/adminOverview";
import type { TeamFilter } from "@/types/dashboard/admin/adminOverview";

interface OverviewHeaderBarProps {
  selectedTeam: TeamFilter;
  onSelectTeam: (team: TeamFilter) => void;
  expectedMembers: number;
  teams?: OverviewTeamOption[];
  isLoading?: boolean;
}

export default function OverviewHeaderBar({
  selectedTeam,
  onSelectTeam,
  expectedMembers,
  teams,
  isLoading = false,
}: OverviewHeaderBarProps) {
  const { data: currentUser } = useCurrentUserQuery();

  const greetingText = useMemo(() => {
    const firstName = currentUser?.name?.trim().split(/\s+/)[0];
    return firstName ? `Welcome back, ${firstName}` : OVERVIEW_META.greeting;
  }, [currentUser?.name]);

  const dateLineText = useMemo(() => {
    const todayIso = toLocalIsoDate();
    return formatReadableDate(todayIso) || OVERVIEW_META.dateLine;
  }, []);

  const teamOptions = useMemo(() => {
    if (teams && teams.length > 0) {
      return [
        { id: "all", name: "All teams" },
        ...teams.map((t) => ({ id: String(t.id), name: t.name })),
      ];
    }
    return OVERVIEW_META.teams.map((team) => ({
      id: String(team),
      name: team === "all" ? "All teams" : String(team),
    }));
  }, [teams]);

  return (
    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-text-ink">
          {greetingText}
        </h1>
        <p className="text-xs sm:text-sm text-text-sub">
          {dateLineText} · {expectedMembers} members expected today
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {teamOptions.map((team) => {
          const active = String(selectedTeam) === team.id;

          return (
            <button
              key={team.id}
              type="button"
              disabled={isLoading}
              onClick={() => onSelectTeam(team.id as TeamFilter)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                active
                  ? "bg-bg-primary text-[#3730a3] border border-[#6366f1]"
                  : "text-text-sub hover:text-text-ink hover:bg-[#f1f5f9]"
              }`}
            >
              {team.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}