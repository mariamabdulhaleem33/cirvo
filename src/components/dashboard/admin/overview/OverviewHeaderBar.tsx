import { useMemo } from "react";
import { RefreshCw } from "lucide-react";
import { OVERVIEW_META } from "@/constants/dashboard/admin/overviewData";
import { useSettings } from "@/context/useSettings";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { formatReadableDate } from "@/lib/overviewDate";
import type {
  OverviewTeamOption,
  TeamFilter,
} from "@/types/dashboard/admin/adminOverview";

interface OverviewHeaderBarProps {
  selectedTeam: TeamFilter;
  onSelectTeam: (team: TeamFilter) => void;
  expectedMembers: number;
  selectedDate: string;
  teams?: OverviewTeamOption[];
  isLoading?: boolean;
  isRefreshing?: boolean;
  onRefresh?: () => void;
}

export default function OverviewHeaderBar({
  selectedTeam,
  onSelectTeam,
  expectedMembers,
  selectedDate,
  teams,
  isLoading = false,
  isRefreshing = false,
  onRefresh,
}: OverviewHeaderBarProps) {
  const { data: currentUser } = useCurrentUserQuery();
  const { t, language } = useSettings();

  const greetingText = useMemo(() => {
    const firstName = currentUser?.name?.trim().split(/\s+/)[0];
    if (firstName) {
      return language === "ar"
        ? `أهلًا بعودتك يا ${firstName}`
        : `Welcome back, ${firstName}`;
    }
    return language === "ar" ? OVERVIEW_META.greeting.ar : OVERVIEW_META.greeting.en;
  }, [currentUser?.name, language]);

  const dateLineText = useMemo(() => {
    const fallback =
      language === "ar" ? OVERVIEW_META.dateLine.ar : OVERVIEW_META.dateLine.en;
    return formatReadableDate(selectedDate, language) || fallback;
  }, [language, selectedDate]);

  const teamOptions = useMemo(() => {
    if (teams && teams.length > 0) {
      return [
        { id: "all", name: t("All teams", "كل الفرق") },
        ...teams.map((team) => ({ id: String(team.id), name: team.name })),
      ];
    }
    return [{ id: "all", name: t("All teams", "كل الفرق") }];
  }, [teams, t]);

  return (
    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
      <div className="space-y-1 min-w-0">
        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-text-ink">
          {greetingText}
        </h1>
        <p className="text-xs sm:text-sm text-text-sub">
          {dateLineText} ·{" "}
          {t(
            `${expectedMembers} members expected on this date`,
            `${expectedMembers} عضو متوقع في هذا التاريخ`
          )}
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
                  ? "bg-bg-primary text-[#3730a3] dark:text-[#a5b4fc] border border-[#6366f1]"
                  : "text-text-sub hover:text-text-ink hover:bg-[#f1f5f9] dark:hover:bg-white/5"
              }`}
            >
              {team.name}
            </button>
          );
        })}

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label={t("Refresh overview", "تحديث نظرة عامة")}
            title={t("Refresh overview", "تحديث نظرة عامة")}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#dbe3ef] dark:border-white/15 text-text-sub hover:text-text-ink hover:bg-[#f1f5f9] dark:hover:bg-white/5 disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
          </button>
        )}
      </div>
    </div>
  );
}
