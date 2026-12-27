import type {
  ScheduleBlockVariant,
  ScheduleEvent,
} from "@/types/dashboard/schedules";

interface ScheduleBlockCardProps {
  event: ScheduleEvent;
  rowHeight?: number;
  showGrace?: boolean;
}

const VARIANT_CLASSES: Record<ScheduleBlockVariant, string> = {
  violet: "bg-[#8067f8] text-white",
  blue: "bg-[#2589f5] text-white",
  teal: "bg-[#0e7490] text-white",
  pink: "bg-[#ec6cb9] text-white",
  amber: "bg-[#f5a623] text-white",
  holiday: "bg-[#f1f3f7] text-[#64748b] items-center justify-center text-center",
};

export default function ScheduleBlockCard({
  event,
  rowHeight = 56,
  showGrace = true,
}: ScheduleBlockCardProps) {
  const top = (event.startHour - 9) * rowHeight;
  const height = Math.max(event.durationHours * rowHeight - 6, 44);

  return (
    <div
      style={{ top: `${top + 3}px`, height: `${height}px` }}
      className={`absolute inset-x-1.5 rounded-xl p-2.5 flex flex-col gap-0.5 overflow-hidden shadow-xs ${VARIANT_CLASSES[event.variant]}`}
    >
      <p className="text-[11px] font-semibold leading-tight truncate">
        {event.title}
      </p>
      {event.timeLabel && (
        <p className="text-[10px] opacity-90 leading-tight truncate">
          {event.timeLabel}
        </p>
      )}
      {showGrace && event.graceLabel && (
        <p className="text-[10px] opacity-80 leading-tight truncate">
          {event.graceLabel}
        </p>
      )}
    </div>
  );
}
