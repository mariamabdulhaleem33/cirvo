import type {
  AttendanceStatus,
  StudentCalendarDay,
} from "@/types/dashboard/attendance";

interface AttendanceCalendarProps {
  monthLabel: string;
  days: StudentCalendarDay[];
}

const WEEKDAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

const DAY_STYLE: Record<
  AttendanceStatus,
  { cell: string; dot: string; label: string }
> = {
  on_time: {
    cell: "bg-[#e9f7ef] text-[#0f5132]",
    dot: "bg-[#10b981]",
    label: "On time",
  },
  late: {
    cell: "bg-[#fef3c7] text-[#92400e]",
    dot: "bg-[#d97706]",
    label: "Late",
  },
  absent: {
    cell: "bg-[#fde8e8] text-[#991b1b]",
    dot: "bg-[#ef4444]",
    label: "Absent",
  },
  partial: {
    cell: "bg-[#e8f1ff] text-[#1e40af]",
    dot: "bg-[#2563eb]",
    label: "Partial",
  },
  excused: {
    cell: "bg-[#f1f5f9] dark:bg-white/5 text-[#475569]",
    dot: "bg-[#64748b]",
    label: "Excused",
  },
  pending_review: {
    cell: "bg-[#ffedd5] text-[#9a3412]",
    dot: "bg-[#ea580c]",
    label: "Pending review",
  },
  upcoming: {
    cell: "bg-[#f1f5f9] text-[#64748b] dark:bg-white/5 dark:text-slate-400",
    dot: "bg-[#64748b]",
    label: "Upcoming",
  },
};

const LEGEND_ITEMS: AttendanceStatus[] = [
  "excused",
  "partial",
  "absent",
  "late",
  "on_time",
];

export default function AttendanceCalendar({
  monthLabel,
  days,
}: AttendanceCalendarProps) {
  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 sm:p-6 flex flex-col justify-between space-y-5 min-w-0">
      <div className="space-y-4">
        <h2 className="text-base font-bold text-text-ink">{monthLabel}</h2>

        <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-text-sub">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((item, idx) => {
            if (!item.day) {
              return <div key={`empty-${idx}`} className="h-12 rounded-xl" />;
            }

            const meta = item.status ? DAY_STYLE[item.status] : null;

            return (
              <div
                key={`${item.day}-${idx}`}
                className={`h-12 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-medium tabular-nums ${
                  meta ? meta.cell : "bg-[#f8fafc] dark:bg-white/5 text-text-sub"
                } ${item.isToday ? "ring-2 ring-[#2563eb]" : ""}`}
              >
                <span>{item.day}</span>
                {meta && (
                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#f1f5f9] dark:border-white/10 text-xs text-text-sub">
        {LEGEND_ITEMS.map((status) => (
          <span key={status} className="inline-flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${DAY_STYLE[status].dot}`}
            />
            {DAY_STYLE[status].label}
          </span>
        ))}
      </div>
    </div>
  );
}
