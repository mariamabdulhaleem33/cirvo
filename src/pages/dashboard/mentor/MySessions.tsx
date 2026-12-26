import { useMemo, useState } from "react";
import {
  SessionFilterTabs,
} from "@/components/dashboard/mentor/sessions/SessionFilterTabs";
import {
  SessionRowCard,
} from "@/components/dashboard/mentor/sessions/SessionRowCard";
import {
  MY_SESSIONS_TABS,
} from "@/constants/dashboard/mentor/mySessions";
import type {
  MentorSessionItem,
  SessionRangeTab,
} from "@/types/dashboard/mentor/sessions";
import { useSettings } from "@/context/SettingsContext";
import { useScheduledSessionsQuery } from "@/hooks/queries/useOrgQueries";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import {
  isoDay,
  localHours,
  sessionLifeStatus,
  timeRangeLabel,
  weekDates,
} from "@/lib/scheduleMapping";
import { ListPageSkeleton } from "@/components/dashboard/skeletons";

const ACCENTS = ["purple", "pink", "amber"] as const;

export default function MySessions() {
  const { t, language } = useSettings();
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

  // Date range for the active tab
  const range = useMemo(() => {
    if (activeRange === "past") {
      const from = new Date();
      from.setDate(from.getDate() - 30);
      const to = new Date();
      to.setDate(to.getDate() - 1);
      return { from: isoDay(from), to: isoDay(to) };
    }
    const dates = weekDates(activeRange === "next_week" ? 1 : 0);
    return { from: isoDay(dates[0]), to: isoDay(dates[6]) };
  }, [activeRange]);

  // The API returns the mentor's own sessions plus their students' — this page
  // lists only the sessions the mentor hosts, so filter by own membership.
  const userQuery = useCurrentUserQuery();
  const ownMembershipId = userQuery.data?.activeMembership?.id;

  const sessionsQuery = useScheduledSessionsQuery(
    ownMembershipId ? { ...range, membership_id: ownMembershipId } : range,
  );

  const sessions = useMemo<MentorSessionItem[]>(() => {
    const list = [...(sessionsQuery.data?.data ?? [])].sort((a, b) =>
      (a.starts_at ?? "").localeCompare(b.starts_at ?? ""),
    );
    return list.map((s, idx) => {
      const policy = s.policy ?? {};
      const start = localHours(s.starts_at, policy.start_time);
      const end = localHours(s.ends_at, policy.end_time);
      const life = sessionLifeStatus((s.local_date ?? "").slice(0, 10));
      const title =
        policy.name ??
        s.membership?.user?.name ??
        s.membership?.name ??
        "Session";
      const roomName = s.room?.name;
      const stateLabel =
        s.state === "cancelled"
          ? t("Cancelled", "ملغية")
          : s.state === "excused"
            ? t("Excused", "بعذر")
            : t("Scheduled", "مجدولة");
      return {
        id: s.id,
        dayLabel: new Date(`${(s.local_date ?? "").slice(0, 10)}T00:00:00`).toLocaleDateString(
          language === "ar" ? "ar-EG" : "en-US",
          { weekday: "short", day: "numeric" },
        ),
        title,
        scheduleMeta: `${timeRangeLabel(start, end, language)}${roomName ? `, ${roomName}` : ""}`,
        attendanceSummary: stateLabel,
        status: life,
        accent: ACCENTS[idx % ACCENTS.length],
        recordingTo:
          life === "done" ? `/mentor/recordings?session=${s.id}` : undefined,
        joinTo:
          life !== "done" ? `/mentor/virtual-office?session=${s.id}` : undefined,
      };
    });
  }, [sessionsQuery.data, language, t]);

  if (sessionsQuery.isLoading) {
    return <ListPageSkeleton />;
  }

  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8 min-w-0">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1 min-w-0">
          <h1 className="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-text-ink">
            {t("My sessions", "جلساتي")}
          </h1>
          <p className="text-sm text-text-sub">
            {t(
              "Sessions you host this week. Recording is available when your organization allows it.",
              "الجلسات التي تقدمها هذا الأسبوع. التسجيل متاح عندما تسمح مؤسستك بذلك.",
            )}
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
            {t("No sessions scheduled for this range.", "لا توجد جلسات مجدولة في هذه الفترة.")}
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