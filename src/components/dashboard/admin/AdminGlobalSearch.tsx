import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Calendar,
  LoaderCircle,
  Search,
  User,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useLocalized, useSettings } from "@/context/useSettings";
import {
  DASHBOARD_NAV_BY_ROLE,
  ICON_MAP,
} from "@/constants/dashboard/navigation";
import {
  useMembersQuery,
  useSchedulesQuery,
  useTeamsQuery,
} from "@/hooks/queries/useOrgQueries";

type SearchGroup = "pages" | "members" | "teams" | "schedules";

interface AdminSearchResult {
  id: string;
  group: SearchGroup;
  title: string;
  subtitle: string;
  to: string;
  icon: LucideIcon;
}

function searchUrl(path: string, value: string): string {
  return `${path}?search=${encodeURIComponent(value)}`;
}

export default function AdminGlobalSearch() {
  const { t } = useSettings();
  const navigate = useNavigate();
  const navGroups = useLocalized(DASHBOARD_NAV_BY_ROLE.admin);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
      setActiveIndex(0);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  const normalizedQuery = debouncedQuery.toLocaleLowerCase();
  const searchEnabled = normalizedQuery.length >= 2;
  const membersQuery = useMembersQuery(
    searchEnabled ? { search: debouncedQuery } : undefined,
    searchEnabled,
  );
  const teamsQuery = useTeamsQuery(searchEnabled);
  const schedulesQuery = useSchedulesQuery(
    searchEnabled ? { search: debouncedQuery } : undefined,
    searchEnabled,
  );

  const results = useMemo<AdminSearchResult[]>(() => {
    if (!searchEnabled) return [];

    const pages = navGroups
      .flatMap((group) => group.items)
      .filter((item) => item.label.toLocaleLowerCase().includes(normalizedQuery))
      .slice(0, 5)
      .map((item) => ({
        id: `page:${item.to}`,
        group: "pages" as const,
        title: item.label,
        subtitle: t("Dashboard page", "صفحة في لوحة التحكم"),
        to: item.to,
        icon: ICON_MAP[item.icon],
      }));

    const members = (membersQuery.data?.data ?? [])
      .filter((member) => member.status !== "deactivated")
      .slice(0, 5)
      .map((member) => {
        const name =
          member.user?.name ??
          (typeof member.name === "string" ? member.name : t("Unnamed member", "عضو بدون اسم"));
        const phone =
          member.user?.phone ??
          (typeof member.phone === "string" ? member.phone : "");
        return {
          id: `member:${member.id}`,
          group: "members" as const,
          title: name,
          subtitle: [member.role, phone].filter(Boolean).join(" · "),
          to: searchUrl("/admin/members", name),
          icon: User,
        };
      });

    const teams = (teamsQuery.data?.data ?? [])
      .filter((team) => team.name.toLocaleLowerCase().includes(normalizedQuery))
      .slice(0, 5)
      .map((team) => ({
        id: `team:${team.id}`,
        group: "teams" as const,
        title: team.name,
        subtitle: t(
          `${team.members_count ?? 0} members`,
          `${team.members_count ?? 0} أعضاء`,
        ),
        to: searchUrl("/admin/teams", team.name),
        icon: UsersRound,
      }));

    const schedules = (schedulesQuery.data?.data ?? []).slice(0, 5).map((schedule) => {
      const membership = schedule.membership as
        | { name?: string; user?: { name?: string } }
        | null
        | undefined;
      const team = schedule.team as { name?: string } | null | undefined;
      const target = membership?.user?.name ?? membership?.name ?? team?.name ?? "";
      const time = [schedule.start_time, schedule.end_time].filter(Boolean).join(" – ");
      return {
        id: `schedule:${schedule.id}`,
        group: "schedules" as const,
        title: schedule.name,
        subtitle: [time, target].filter(Boolean).join(" · "),
        to: searchUrl("/admin/schedules", schedule.name),
        icon: Calendar,
      };
    });

    return [...pages, ...members, ...teams, ...schedules];
  }, [
    searchEnabled,
    navGroups,
    normalizedQuery,
    membersQuery.data,
    teamsQuery.data,
    schedulesQuery.data,
    t,
  ]);

  const groupLabel = (group: SearchGroup) => {
    if (group === "pages") return t("Pages", "الصفحات");
    if (group === "members") return t("Members", "الأعضاء");
    if (group === "teams") return t("Teams", "الفرق");
    return t("Schedules", "الجداول");
  };

  const openResult = (result: AdminSearchResult) => {
    navigate(result.to);
    setOpen(false);
    setQuery("");
    setDebouncedQuery("");
    inputRef.current?.blur();
  };

  const showDropdown = open && query.trim().length > 0;
  const isLoading =
    searchEnabled &&
    (membersQuery.isLoading || teamsQuery.isLoading || schedulesQuery.isLoading);
  const hasError =
    searchEnabled &&
    (membersQuery.isError || teamsQuery.isError || schedulesQuery.isError);
  const activeResult = results[activeIndex];

  return (
    <div
      ref={containerRef}
      className="relative hidden w-36 md:block lg:w-44 xl:w-72"
    >
      <Search className="pointer-events-none absolute inset-s-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-text-sub" />
      <input
        ref={inputRef}
        type="search"
        role="combobox"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
          setActiveIndex(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setOpen(false);
            inputRef.current?.blur();
          } else if (event.key === "ArrowDown" && results.length > 0) {
            event.preventDefault();
            setOpen(true);
            setActiveIndex((index) => (index + 1) % results.length);
          } else if (event.key === "ArrowUp" && results.length > 0) {
            event.preventDefault();
            setActiveIndex((index) => (index - 1 + results.length) % results.length);
          } else if (event.key === "Enter" && activeResult) {
            event.preventDefault();
            openResult(activeResult);
          }
        }}
        placeholder={t("Search members, teams, schedules…", "ابحث عن أعضاء أو فرق أو جداول…")}
        aria-label={t("Search the admin dashboard", "البحث في لوحة تحكم الأدمن")}
        aria-autocomplete="list"
        aria-expanded={showDropdown}
        aria-controls="admin-global-search-results"
        aria-activedescendant={showDropdown && activeResult ? activeResult.id : undefined}
        className="h-9 w-full rounded-lg border border-[#e2e8f0] dark:border-white/15 bg-[#f8fafc] dark:bg-white/5 ps-9 pe-11 text-xs text-text-ink focus:border-[#4f46e5] focus:bg-white dark:focus:bg-white/10 focus:outline-none"
      />
      <kbd className="pointer-events-none absolute inset-e-2 top-1/2 -translate-y-1/2 rounded border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-white/5 px-1.5 py-0.5 text-[10px] text-text-sub">
        ⌘K
      </kbd>

      {showDropdown && (
        <div
          id="admin-global-search-results"
          role="listbox"
          aria-label={t("Search results", "نتائج البحث")}
          className="absolute inset-e-0 top-11 z-50 max-h-[min(32rem,calc(100dvh-6rem))] w-[min(26rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-[#0b132b] p-2 shadow-2xl"
        >
          {!searchEnabled ? (
            <p className="px-3 py-6 text-center text-xs text-text-sub">
              {t("Type at least 2 characters to search.", "اكتب حرفين على الأقل للبحث.")}
            </p>
          ) : (
            <>
              {(isLoading || membersQuery.isFetching || teamsQuery.isFetching || schedulesQuery.isFetching) && (
                <div className="flex items-center gap-2 px-3 py-2 text-[11px] text-text-sub">
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  {t("Updating results…", "جارٍ تحديث النتائج…")}
                </div>
              )}

              {hasError && (
                <div role="alert" className="mb-1 flex items-center gap-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {t("Some live results could not be loaded.", "تعذّر تحميل بعض النتائج المباشرة.")}
                </div>
              )}

              {results.map((result, index) => {
                const Icon = result.icon;
                const startsGroup = index === 0 || results[index - 1].group !== result.group;
                const active = index === activeIndex;
                return (
                  <div key={result.id}>
                    {startsGroup && (
                      <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-text-sub">
                        {groupLabel(result.group)}
                      </p>
                    )}
                    <button
                      id={result.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => openResult(result)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start ${
                        active ? "bg-[#eef0ff] dark:bg-white/10" : "hover:bg-[#f8fafc] dark:hover:bg-white/5"
                      }`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f1f5f9] dark:bg-white/5 text-[#4f46e5] dark:text-[#a5b4fc]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-text-ink dark:text-white">
                          {result.title}
                        </span>
                        {result.subtitle && (
                          <span className="block truncate text-[10px] capitalize text-text-sub">
                            {result.subtitle}
                          </span>
                        )}
                      </span>
                    </button>
                  </div>
                );
              })}

              {!isLoading && results.length === 0 && (
                <div className="px-3 py-7 text-center">
                  <Search className="mx-auto mb-2 h-6 w-6 text-text-sub" />
                  <p className="text-xs font-medium text-text-ink dark:text-white">
                    {t("No results found", "لا توجد نتائج")}
                  </p>
                  <p className="mt-1 break-words text-[11px] text-text-sub">
                    {t(`Nothing matches “${debouncedQuery}”.`, `لا يوجد ما يطابق «${debouncedQuery}».`)}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
