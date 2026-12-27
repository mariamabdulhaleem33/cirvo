import Btn from "@/components/ui/Btn";
import type { AttendancePeriod } from "@/types/dashboard/attendance";

interface AttendanceHeaderProps {
  title: string;
  subtitle: string;
  period?: AttendancePeriod;
  onPeriodChange?: (period: AttendancePeriod) => void;
  onOpenReview?: () => void;
  reviewLabel?: string;
}

export default function AttendanceHeader({
  title,
  subtitle,
  period,
  onPeriodChange,
  onOpenReview,
  reviewLabel = "Request review",
}: AttendanceHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between w-full min-w-0">
      <div className="space-y-1 min-w-0">
        <h1 className="text-xl sm:text-[28px] font-bold text-text-ink">
          {title}
        </h1>
        <p className="text-sm text-text-sub">{subtitle}</p>
      </div>

      {(onOpenReview || (period && onPeriodChange)) && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onOpenReview && (
            <Btn
              type="main"
              label={reviewLabel}
              onClick={onOpenReview}
              width="w-auto"
            />
          )}

          {period && onPeriodChange && (
            <div className="inline-flex rounded-xl border border-[#dce3ef] dark:border-white/15 bg-[#f8fafc] dark:bg-white/5 p-1 text-xs font-medium">
              {(["this_month", "last_month"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onPeriodChange(key)}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    period === key
                      ? "bg-white dark:bg-bg-secondary text-text-ink shadow-xs"
                      : "text-text-sub hover:text-text-ink"
                  }`}
                >
                  {key === "this_month" ? "This month" : "Last month"}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
