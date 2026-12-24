import { ChevronDown, Search } from "lucide-react";
import type { MemberFilterTab } from "@/types/dashboard/admin/members";
import { useSettings } from "@/context/SettingsContext";

interface MembersFiltersBarProps {
  activeTab: MemberFilterTab;
  onTabChange: (tab: MemberFilterTab) => void;
  selectedTeam: string;
  onTeamChange: (team: string) => void;
  teams: string[];
  search?: string;
  onSearchChange?: (val: string) => void;
}

const FILTER_TABS: { key: MemberFilterTab }[] = [
  { key: "all" },
  { key: "admins" as MemberFilterTab },
  { key: "mentors" },
  { key: "students" },
  { key: "pending" },
];

export default function MembersFiltersBar({
  activeTab,
  onTabChange,
  selectedTeam,
  onTeamChange,
  teams,
  search = "",
  onSearchChange,
}: MembersFiltersBarProps) {
  const { t } = useSettings();

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="inline-flex flex-wrap rounded-xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-1 gap-1">
        {FILTER_TABS.map((tab) => {
          const active = activeTab === tab.key;
          const label =
            tab.key === "all"
              ? t("All", "الكل")
              : (tab.key as string) === "admins"
                ? t("Admins", "الأدمن")
                : tab.key === "mentors"
                  ? t("Mentors", "المنتورز")
                  : tab.key === "students"
                    ? t("Students", "الطلاب")
                    : t("Pending invites", "الدعوات المعلقة");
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
              {label}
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
          {teams.map((team) => (
            <option key={team} value={team}>
              {team}
            </option>
          ))}
        </select>
        <ChevronDown className="w-4 h-4 text-text-sub pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2" />
      </div>

      {onSearchChange && (
        <div className="relative flex-1 min-w-48">
          <Search className="w-4 h-4 text-text-sub pointer-events-none absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("Search by name or phone…", "ابحث بالاسم أو الموبايل…")}
            className="w-full h-10 rounded-xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary ps-9 pe-3 text-xs text-text-ink focus:outline-none focus:border-[#2589f5]"
          />
        </div>
      )}
    </div>
  );
}