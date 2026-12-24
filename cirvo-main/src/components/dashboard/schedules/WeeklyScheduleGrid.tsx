import ScheduleBlockCard from "@/components/dashboard/schedules/ScheduleBlockCard";
import {
  SCHEDULE_DAYS,
  SCHEDULE_HOURS,
} from "@/constants/dashboard/schedulesData";
import type { ScheduleEvent } from "@/types/dashboard/schedules";
import { useLocalized } from "@/context/SettingsContext";

interface WeeklyScheduleGridProps {
  events: ScheduleEvent[];
  highlightDayIndex?: number;
  showGrace?: boolean;
  /** Real week labels (default: static sample labels). */
  days?: { label: string; index: number }[];
}

const ROW_HEIGHT = 56;

export default function WeeklyScheduleGrid({
  events,
  highlightDayIndex,
  showGrace = true,
  days,
}: WeeklyScheduleGridProps) {
  const fallbackDays = useLocalized(SCHEDULE_DAYS);
  const scheduleDays = days ?? fallbackDays;

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary overflow-x-auto">
      <div className="min-w-205">
        <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b border-[#e8ecf5] dark:border-white/10">
          <div className="h-11 border-e border-[#e8ecf5] dark:border-white/10" />
          {scheduleDays.map((day) => {
            const isHighlighted = highlightDayIndex === day.index;
            return (
              <div
                key={day.index}
                className={`h-11 flex items-center justify-center text-xs font-semibold border-e last:border-e-0 border-[#e8ecf5] dark:border-white/10 ${
                  isHighlighted
                    ? "bg-[#f4f7fb] text-[#2563eb]"
                    : "text-text-ink"
                }`}
              >
                {day.label}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))]">
          <div className="border-e border-[#e8ecf5] dark:border-white/10">
            {SCHEDULE_HOURS.map((hour) => (
              <div
                key={hour}
                style={{ height: `${ROW_HEIGHT}px` }}
                className="flex items-start justify-end pe-2.5 pt-1.5 text-[11px] font-medium text-text-sub border-b last:border-b-0 border-[#eef2f7]"
              >
                {hour}
              </div>
            ))}
          </div>

          {scheduleDays.map((day) => {
            const dayEvents = events.filter((ev) => ev.dayIndex === day.index);
            const isHighlighted = highlightDayIndex === day.index;

            return (
              <div
                key={day.index}
                className={`relative border-e last:border-e-0 border-[#e8ecf5] dark:border-white/10 ${
                  isHighlighted ? "bg-[#f8fafc] dark:bg-white/5" : ""
                }`}
              >
                {SCHEDULE_HOURS.map((hour) => (
                  <div
                    key={hour}
                    style={{ height: `${ROW_HEIGHT}px` }}
                    className="border-b last:border-b-0 border-[#eef2f7]"
                  />
                ))}

                {dayEvents.map((ev) => (
                  <ScheduleBlockCard
                    key={ev.id}
                    event={ev}
                    rowHeight={ROW_HEIGHT}
                    showGrace={showGrace}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}