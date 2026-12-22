import { ChevronDown } from "lucide-react";
import { MEMBER_TEAMS } from "@/constants/dashboard/admin/membersData";
import type { MemberFilterTab } from "@/types/dashboard/admin/members";
import { useSettings } from "@/context/SettingsContext";

interface MembersFiltersBarProps {
  activeTab: MemberFilterTab;
  onTabChange: (tab: MemberFilterTab) => void;
  selectedTeam: string;
  onTeamChange: (team: string) => void;
}

const FILTER_TABS: { key: MemberFilterTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "mentors", label: "Mentors" },
  { key: "students", label: "Students" },
  { key: "pending", label: "Pending invites" },
];

export default function MembersFiltersBar({
  activeTab,
  onTabChange,
  selectedTeam,
  onTeamChange,
}: MembersFiltersBarProps) {
  const { t } = useSettings();

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="inline-flex flex-wrap rounded-xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-1 gap-1">
        {FILTER_TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onTabChange(tab.key)}
              className={`h-8 px-3.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-[#f1f5f9] dark:bg-white/5 text-text-ink font-semibold"
                  : "text-text-sub hover:text-text-ink"
              }`}
            >
              {tab.key === "all"
                ? t("All", "الكل")
                : tab.key === "mentors"
                  ? t("Mentors", "المنتورز")
                  : tab.key === "students"
                    ? t("Students", "الطلاب")
                    : t("Pending invites", "الدعوات المعلقة")}
            </button>
          );
        })}
      </div>

      <div className="relative">
        <select
          value={selectedTeam}
          onChange={(e) => onTeamChange(e.target.value)}
          aria-label={t("Filter by team", "فلترة حسب الفريق")}
          className="h-10 appearance-none rounded-xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary ps-3.5 pe-9 text-xs font-medium text-text-ink focus:outline-none focus:border-[#2589f5] cursor-pointer"
        >
          <option value="all">{t("All teams", "كل الفرق")}</option>
          {MEMBER_TEAMS.map((team) => (
            <option key={team} value={team}>
              {team}
            </option>
          ))}
        </select>
        <ChevronDown className="w-4 h-4 text-text-sub pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2" />
      </div>
    </div>
  );
}