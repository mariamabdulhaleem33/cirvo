import { useState } from "react";
import {
  SessionFilterTabs,
} from "@/components/dashboard/mentor/sessions/SessionFilterTabs";
import {
  SessionRowCard,
} from "@/components/dashboard/mentor/sessions/SessionRowCard";
import {
  MENTOR_SESSIONS_BY_RANGE,
  MY_SESSIONS_TABS,
} from "@/constants/dashboard/mentor/mySessions";
import type { SessionRangeTab } from "@/types/dashboard/mentor/sessions";
import { useSettings } from "@/context/SettingsContext";

export default function MySessions() {
  const { t } = useSettings();
  const sessionTabs = MY_SESSIONS_TABS.map((tab) => ({
    ...tab,
    label:
      tab.key === "this_week"
        ? t("This week", "هذا الأسبوع")
        : tab.key === "next_week"
          ? t("Next week", "الأسبوع الجاي")
          : t("Past", "السابقة"),
  }));

  const [activeRange, setActiveRange] = useState<SessionRangeTab>("this_week");
  const sessions = MENTOR_SESSIONS_BY_RANGE[activeRange];

  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8 min-w-0">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1 min-w-0">
          <h1 className="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-text-ink">
            My sessions
          </h1>
          <p className="text-sm text-text-sub">
            Sessions you host this week. Recording is available when your
            organization allows it.
          </p>
        </div>

        <SessionFilterTabs
          tabs={sessionTabs}
          value={activeRange}
          onChange={setActiveRange}
        />
      </div>

      <section className="rounded-3xl border border-[#e5e7eb] dark:border-white/10 bg-white dark:bg-bg-secondary p-4 sm:p-6 space-y-3.5 min-w-0">
        {sessions.length === 0 ? (
          <div className="py-12 text-center text-sm text-text-sub">
            No sessions scheduled for this range.
          </div>
        ) : (
          sessions.map((session) => (
            <SessionRowCard key={session.id} session={session} />
          ))
        )}
      </section>
    </div>
  );
}