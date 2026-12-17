import Check from "@/components/ui/Check";
import { ATTENDANCE_FEATURE } from "@/constants/landing/LandingHome";

export default function AttendanceFeatureSection() {
  return (
    <section className="w-full bg-bg-secondary  py-16">
      <div className="max-w-7xl mx-auto px-8 flex items-center justify-between gap-12">
        <div className="w-[46%] space-y-4">
          <h2 className="text-[2rem] leading-tight font-bold tracking-tight text-text-ink max-w-sm">
            {ATTENDANCE_FEATURE.title}
          </h2>

          <p className="text-md leading-relaxed text-text-sub max-w-md">
            {ATTENDANCE_FEATURE.description}
          </p>

          <ul className="space-y-3 pt-2 max-w-sm">
            {ATTENDANCE_FEATURE.bullets.map((bullet) => (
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

        <div className="w-[52%] flex justify-end">
          <div className="w-full max-w-135 rounded-2xl bg-[#ecebfa] p-6">
            <div className="rounded-xl bg-white border border-[#d5d8e2] p-4 space-y-3.5 shadow-2xs">
              <div className="grid grid-cols-3 gap-3">
                {ATTENDANCE_FEATURE.metrics.map((metric) => (
                  <div key={metric.label} className="space-y-1">
                    <span className="block text-[11px] text-text-sub">
                      {metric.label}
                    </span>
                    <div className="rounded-lg bg-[#eef0f3] px-3.5 py-2.5 text-xs font-semibold text-text-ink">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-[#d5d2ec] px-4 py-3.5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-3xl leading-none font-bold text-text-ink">
                    {ATTENDANCE_FEATURE.summary.minutes}
                  </p>
                  <p className="text-[11px] text-text-sub mt-1.5">
                    {ATTENDANCE_FEATURE.summary.unit}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5efe8] px-2.5 py-0.5 text-[11px] font-medium text-[#c26d1f]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#d97706]" />
                    {ATTENDANCE_FEATURE.summary.badge}
                  </span>
                  <span className="text-[11px] text-text-sub">
                    {ATTENDANCE_FEATURE.summary.formula}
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
