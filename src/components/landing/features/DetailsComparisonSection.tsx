import { Check, Clock, Link2, ShieldAlert, TrendingUp, X } from "lucide-react";
import { DETAILS_COMPARISON_DATA } from "@/constants/landing/Features";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";
import type { UsualRowIconType } from "@/types/landing";

const USUAL_ICON_MAP: Record<UsualRowIconType, typeof Link2> = {
  link: Link2,
  clock: Clock,
  shield: ShieldAlert,
  chart: TrendingUp,
};

export default function DetailsComparisonSection() {
  const { heading, subheading, usualSheet, withCirvo } = useSiteSection(
    "features",
    "detailsComparison",
    DETAILS_COMPARISON_DATA
  );

  return (
    <section className="w-full bg-bg-primary py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-[2rem] font-bold tracking-tight text-text-ink">
            {heading}
          </h2>
          <p className="text-xs sm:text-sm text-text-sub">
            {subheading}
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <div className="rounded-3xl bg-white dark:bg-bg-secondary dark:border dark:border-white/10 p-6 sm:p-8 shadow-[0_8px_30px_rgba(15,23,42,0.04)] dark:shadow-none flex flex-col justify-between space-y-7">
            <h3 className="text-center text-sm sm:text-base font-bold text-text-ink">
              {usualSheet.title}
            </h3>
            <div className="space-y-5">
              {usualSheet.rows.map((row) => {
                const RowIcon = USUAL_ICON_MAP[row.icon];

                return (
                  <div
                    key={row.id}
                    className="grid grid-cols-[auto_24px_1fr] items-center gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-[#eef0f8] text-[#5358d9] flex items-center justify-center shrink-0">
                        <RowIcon className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-xs font-semibold text-text-ink truncate">
                        {row.label}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="w-6 h-6 rounded-full bg-[#fdf2f2] text-[#e05252] flex items-center justify-center shrink-0"
                    >
                      <X className="w-3 h-3 stroke-[2.2]" />
                    </span>

                    <p className="text-xs leading-relaxed text-[#64748b]">
                      {row.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl bg-card text-white p-6 sm:p-8 shadow-[0_20px_45px_rgba(4,8,26,0.22)] flex flex-col justify-between space-y-7">
            <h3 className="text-center text-sm sm:text-base font-bold text-white">
              {withCirvo.title}
            </h3>

            <div className="space-y-5">
              {withCirvo.rows.map((row) => (
                <div key={row.id} className="flex items-center gap-3.5">
                  <span
                    aria-hidden="true"
                    className="w-7 h-7 rounded-full bg-linear-to-tr from-[#635bff] via-[#3b72f6] to-[#1ca7ec] text-white flex items-center justify-center shrink-0 shadow-[0_0_14px_rgba(59,114,246,0.35)]"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>

                  <p className="text-xs leading-relaxed text-white/85">
                    {row.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
