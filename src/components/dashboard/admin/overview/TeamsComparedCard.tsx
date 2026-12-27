import { useSettings } from "@/context/useSettings";
import OverviewCardState from "@/components/dashboard/admin/overview/OverviewCardState";
import type { TeamComparisonItem } from "@/types/dashboard/admin/adminOverview";

interface TeamsComparedCardProps {
  teams: TeamComparisonItem[];
  rangeLabel?: string;
  isLoading?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
}

export default function TeamsComparedCard({
  teams,
  rangeLabel,
  isLoading = false,
  errorMessage,
  onRetry,
}: TeamsComparedCardProps) {
  const { t } = useSettings();

  return (
    <section className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 flex flex-col justify-start gap-5 h-full">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-text-ink">
            {t("Teams compared", "مقارنة الفرق")}
          </h2>
          {rangeLabel && <p className="mt-1 text-[11px] text-text-sub" dir="ltr">{rangeLabel}</p>}
        </div>
        <span className="text-xs text-text-sub">{t("this week", "هذا الأسبوع")}</span>
      </div>

      <OverviewCardState
        isLoading={isLoading}
        errorMessage={errorMessage}
        onRetry={onRetry}
        isEmpty={teams.length === 0}
        emptyMessage={t("No team comparison data for this range.", "لا توجد بيانات مقارنة لهذه الفترة.")}
      >
        <div className="space-y-5">
          {teams.map((item, index) => {
            const pct = Math.max(0, Math.min(100, item.punctualPct));
            const barClass = item.barGradient?.startsWith("bg-")
              ? item.barGradient
              : `bg-linear-to-r ${item.barGradient || "from-[#4f46e5] to-[#6366f1]"}`;

            return (
              <div key={item.teamId || `${item.team}-${index}`} className="space-y-2">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-medium text-text-ink truncate">{item.team}</span>
                  <span className="text-text-sub tabular-nums shrink-0">
                    <strong className="text-text-ink font-semibold">{pct}%</strong>{" "}
                    {t("punctual", "ملتزم")}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#e2e8f0] dark:bg-white/10 overflow-hidden">
                  <div style={{ width: `${pct}%` }} className={`h-full rounded-full ${barClass}`} />
                </div>
              </div>
            );
          })}
        </div>
      </OverviewCardState>

      <div className="rounded-xl bg-[#f1f5f9] dark:bg-white/5 p-4">
        <p className="text-xs text-text-sub leading-relaxed">
          {t(
            "Punctuality uses finalized attendance; connected time is not productive work.",
            "الالتزام يعتمد على الحضور النهائي؛ ووقت الاتصال لا يعني العمل المنتج.",
          )}
        </p>
      </div>
    </section>
  );
}
