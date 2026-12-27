import Check from "@/components/ui/Check";
import { ATTENDANCE_FEATURE } from "@/constants/landing/LandingHome";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

export default function AttendanceFeatureSection() {
  const feature = useSiteSection("home", "attendanceFeature", ATTENDANCE_FEATURE);

  return (
    <section className="w-full bg-bg-secondary py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-12">
        <div className="w-full lg:w-[46%] space-y-4 text-center lg:text-start flex flex-col items-center lg:items-start">
          <h2 className="text-2xl sm:text-[2rem] leading-tight font-bold tracking-tight text-text-ink max-w-sm">
            {feature.title}
          </h2>

          <p className="text-md leading-relaxed text-text-sub max-w-md">
            {feature.description}
          </p>

          <ul className="space-y-3 pt-2 max-w-sm text-start">
            {feature.bullets.map((bullet) => (
              <li
                key={bullet}
                className="flex items-start gap-3 text-sm leading-relaxed text-text-ink"
              >
                <Check />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="w-full lg:w-[52%] flex justify-center lg:justify-end">
          <div className="w-full max-w-135 rounded-2xl bg-[#ecebfa] dark:bg-white/5 p-4 sm:p-6">
            <div className="rounded-xl bg-white dark:bg-bg-secondary border border-[#d5d8e2] dark:border-white/10 p-4 space-y-3.5 shadow-2xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {feature.metrics.map((metric) => (
                  <div key={metric.label} className="space-y-1">
                    <span className="block text-[11px] text-text-sub">
                      {metric.label}
                    </span>
                    <div className="rounded-lg bg-[#eef0f3] dark:bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-text-ink">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-[#d5d2ec] dark:bg-[#4F3FE3]/20 px-4 py-3.5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-3xl leading-none font-bold text-text-ink">
                    {feature.summary.minutes}
                  </p>
                  <p className="text-[11px] text-text-sub mt-1.5">
                    {feature.summary.unit}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5 text-end">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5efe8] dark:bg-[#d97706]/20 px-2.5 py-0.5 text-[11px] font-medium text-[#c26d1f] dark:text-[#f5a45f]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#d97706]" />
                    {feature.summary.badge}
                  </span>
                  <span className="text-[11px] text-text-sub">
                    {feature.summary.formula}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
