import { useMemo, useState } from "react";
import WeeklyScheduleGrid from "@/components/dashboard/schedules/WeeklyScheduleGrid";
import type { ScheduleEvent, ScheduleWeek } from "@/types/dashboard/schedules";
import { useSettings } from "@/context/SettingsContext";
import { useScheduledSessionsQuery } from "@/hooks/queries/useOrgQueries";
import {
  isoDay,
  mapSessionToGridEvent,
  weekDates,
  weekDayLabels,
} from "@/lib/scheduleMapping";
import { ListPageSkeleton } from "@/components/dashboard/skeletons";

export default function StudentSchedulesPage() {
  const { t, language } = useSettings();

  const [week, setWeek] = useState<ScheduleWeek>("this_week");

  const offset = week === "this_week" ? 0 : 1;
  const dates = useMemo(() => weekDates(offset), [offset]);
  const days = useMemo(() => weekDayLabels(dates, language), [dates, language]);

  const sessionsQuery = useScheduledSessionsQuery({
    from: isoDay(dates[0]),
    to: isoDay(dates[6]),
  });

  const events = useMemo<ScheduleEvent[]>(
    () =>
      (sessionsQuery.data?.data ?? [])
        .map((s) => mapSessionToGridEvent(s, dates, language))
        .filter((e): e is ScheduleEvent => e !== null),
    [sessionsQuery.data, dates, language],
  );

  const todayIndex = useMemo(() => {
    if (week !== "this_week") return undefined;
    const todayIso = isoDay(new Date());
    const idx = dates.findIndex((d) => isoDay(d) === todayIso);
    return idx === -1 ? undefined : idx;
  }, [week, dates]);

  if (sessionsQuery.isLoading) {
    return <ListPageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
            {t("My schedule", "جدولي")}
          </h1>
          <p className="text-sm text-text-sub">
            {t(
              "Your weekly times in Cairo time. You’ll get a notification if anything changes.",
              "مواعيدك الأسبوعية بتوقيت القاهرة. سيصلك إشعار عند أي تغيير.",
            )}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#dce3ef] dark:border-white/15 bg-[#f8fafc] dark:bg-white/5 p-1 text-xs font-medium">
          {(["this_week", "next_week"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setWeek(key)}
              className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                week === key
                  ? "bg-white dark:bg-bg-secondary text-text-ink shadow-xs"
                  : "text-text-sub hover:text-text-ink"
              }`}
            >
              {key === "this_week" ? t("This week", "هذا الأسبوع") : t("Next week", "الأسبوع الجاي")}
            </button>
          ))}
        </div>
      </div>

      <WeeklyScheduleGrid
        events={events}
        days={days}
        highlightDayIndex={todayIndex}
        showGrace={false}
      />
    </section>
  );
}
