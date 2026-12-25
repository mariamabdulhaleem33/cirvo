import { useSettings } from "@/context/SettingsContext";
import type { TeamKpiSnapshot } from "@/types/dashboard/admin/adminOverview";

interface OverviewKpiGridProps {
  kpi: TeamKpiSnapshot;
}

export default function OverviewKpiGrid({ kpi }: OverviewKpiGridProps) {
  const { t } = useSettings();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-2xl bg-linear-to-r from-[#1d8cf8] via-[#4f7df9] to-[#7c6cf6] p-6 text-white flex flex-col justify-between min-h-37">
          <p className="text-sm font-medium text-white/90">
            {t("Present now", "متواجد الآن")}
          </p>
          <div className="space-y-1">
            <p className="text-4xl font-bold leading-none tabular-nums">
              {kpi.presentNow}
            </p>
            <p className="text-xs text-white/85">
              {t(
                `of ${kpi.expectedTotal} expected`,
                `من ${kpi.expectedTotal} متوقع`
              )}
            </p>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 flex flex-col justify-between min-h-37">
          <p className="text-sm font-medium text-text-sub">
            {t("On time", "في الموعد")}
          </p>
          <div className="space-y-1.5">
            <p className="text-4xl font-bold text-text-ink leading-none tabular-nums">
              {kpi.onTime}
            </p>
            <p className="text-xs font-medium text-[#15803d] dark:text-[#4ade80] tabular-nums">
              ▲ {kpi.onTimeDeltaPct}%
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 space-y-3">
          <p className="text-sm font-medium text-[#b45309] dark:text-[#fbbf24]">
            {t("Late", "متأخر")}
          </p>
          <p className="text-3xl font-bold text-text-ink tabular-nums">
            {kpi.late}
          </p>
          <p className="text-xs font-medium text-[#b45309] dark:text-[#fbbf24] tabular-nums">
            ▲ {kpi.lateDelta}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 space-y-3">
          <p className="text-sm font-medium text-[#dc2626] dark:text-[#f87171]">
            {t("Absent", "غائب")}
          </p>
          <p className="text-3xl font-bold text-text-ink tabular-nums">
            {kpi.absent}
          </p>
          <p className="text-xs text-text-sub">
            {t("final after window", "نهائي بعد انتهاء النافذة")}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 space-y-3">
          <p className="text-sm font-medium text-text-sub">
            {t("Pending review", "قيد المراجعة")}
          </p>
          <p className="text-3xl font-bold text-text-ink tabular-nums">
            {kpi.pendingReview}
          </p>
          <p className="text-xs text-text-sub">
            {t("needs a decision", "يحتاج قرار")}
          </p>
        </div>
      </div>
    </div>
  );
}