import { useState } from "react";
import WeeklyScheduleGrid from "@/components/dashboard/schedules/WeeklyScheduleGrid";
import {
  STUDENT_SCHEDULES_BY_WEEK,
} from "@/constants/dashboard/schedulesData";
import type { ScheduleWeek } from "@/types/dashboard/schedules";
import { useSettings } from "@/context/SettingsContext";

export default function StudentSchedulesPage() {
  const { t } = useSettings();

  const [week, setWeek] = useState<ScheduleWeek>("this_week");

  const events = STUDENT_SCHEDULES_BY_WEEK[week];

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
            My schedule
          </h1>
          <p className="text-sm text-text-sub">
            Your weekly times in Cairo time. You’ll get a notification if anything changes.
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
        highlightDayIndex={week === "this_week" ? 3 : undefined}
        showGrace={false}
      />
    </section>
  );
}