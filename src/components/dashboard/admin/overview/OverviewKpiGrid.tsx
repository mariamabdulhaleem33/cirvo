import { Skeleton } from "@/components/ui/skeleton";
import { useSettings } from "@/context/useSettings";
import type { TeamKpiSnapshot } from "@/types/dashboard/admin/adminOverview";

interface OverviewKpiGridProps {
  kpi: TeamKpiSnapshot;
  reviewsLoading?: boolean;
}

function connectedLabel(seconds: number): string {
  const safeSeconds = Math.max(0, seconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export default function OverviewKpiGrid({ kpi, reviewsLoading = false }: OverviewKpiGridProps) {
  const { t } = useSettings();
  const onTimeNote =
    kpi.onTimeDeltaPct !== null
      ? `${kpi.onTimeDeltaPct >= 0 ? "▲" : "▼"} ${Math.abs(kpi.onTimeDeltaPct)}%`
      : kpi.onTimeRatePct !== null
        ? t(`${kpi.onTimeRatePct}% punctuality`, `${kpi.onTimeRatePct}٪ التزام بالمواعيد`)
        : t("No finalized arrivals yet", "لا توجد وصولات نهائية بعد");

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-2xl bg-linear-to-r from-[#1d8cf8] via-[#4f7df9] to-[#7c6cf6] p-6 text-white flex flex-col justify-between min-h-40 gap-5">
          <p className="text-sm font-medium text-white/90">
            {t("Present now", "متواجد الآن")}
          </p>
          <div className="space-y-1">
            <p className="text-4xl font-bold leading-none tabular-nums">
              {kpi.presentNow}
            </p>
            <p className="text-xs text-white/85">
              {t(
                `of ${kpi.expectedTotal} expected on the selected date`,
                `من ${kpi.expectedTotal} متوقع في التاريخ المحدد`,
              )}
            </p>
          </div>
          <p className="text-[11px] text-white/75 tabular-nums">
            {t(
              `Confirmed connected time: ${connectedLabel(kpi.connectedSeconds)}`,
              `وقت الاتصال المؤكد: ${connectedLabel(kpi.connectedSeconds)}`,
            )}
          </p>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 flex flex-col justify-between min-h-40 gap-5">
          <p className="text-sm font-medium text-text-sub">
            {t("On time", "في الموعد")}
          </p>
          <div className="space-y-1.5">
            <p className="text-4xl font-bold text-text-ink leading-none tabular-nums">
              {kpi.onTime}
            </p>
            <p className={`text-xs font-medium tabular-nums ${
              (kpi.onTimeDeltaPct ?? 0) < 0
                ? "text-[#dc2626] dark:text-[#f87171]"
                : "text-[#15803d] dark:text-[#4ade80]"
            }`}>
              {onTimeNote}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-5 space-y-3">
          <p className="text-sm font-medium text-[#b45309] dark:text-[#fbbf24]">
            {t("Late", "متأخر")}
          </p>
          <p className="text-3xl font-bold text-text-ink tabular-nums">{kpi.late}</p>
          <p className="text-xs text-text-sub">
            {kpi.lateDelta !== null
              ? `${kpi.lateDelta >= 0 ? "+" : ""}${kpi.lateDelta} ${t("vs previous period", "عن الفترة السابقة")}`
              : t("on the selected date", "في التاريخ المحدد")}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-5 space-y-3">
          <p className="text-sm font-medium text-[#dc2626] dark:text-[#f87171]">
            {t("Absent", "غائب")}
          </p>
          <p className="text-3xl font-bold text-text-ink tabular-nums">{kpi.absent}</p>
          <p className="text-xs text-text-sub">
            {t("final after the verification window", "نهائي بعد انتهاء نافذة التحقق")}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-5 space-y-3">
          <p className="text-sm font-medium text-text-sub">{t("Excused", "بعذر")}</p>
          <p className="text-3xl font-bold text-text-ink tabular-nums">{kpi.excused}</p>
          <p className="text-xs text-text-sub">
            {t("approved exceptions", "استثناءات معتمدة")}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-5 space-y-3">
          <p className="text-sm font-medium text-text-sub">
            {t("Pending verification", "بانتظار التحقق")}
          </p>
          <p className="text-3xl font-bold text-text-ink tabular-nums">
            {kpi.pendingVerification}
          </p>
          <p className="text-xs text-text-sub">
            {t("verification window is still open", "نافذة التحقق ما زالت مفتوحة")}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-5 space-y-3">
          <p className="text-sm font-medium text-[#4f46e5] dark:text-[#a5b4fc]">
            {t("Review requests", "طلبات المراجعة")}
          </p>
          {reviewsLoading ? (
            <Skeleton className="h-9 w-12" />
          ) : (
            <p className="text-3xl font-bold text-text-ink tabular-nums">{kpi.pendingReview}</p>
          )}
          <p className="text-xs text-text-sub">
            {t("awaiting an admin decision", "بانتظار قرار الأدمن")}
          </p>
        </div>
      </div>
    </div>
  );
}
