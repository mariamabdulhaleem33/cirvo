import {
  ACCESS_LINKS_FEATURE,
  ICON_MAP,
} from "@/constants/landing/LandingHome";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";
import Btn from "../../ui/Btn";

export default function AccessLinksSection() {
  const feature = useSiteSection("home", "accessLinksFeature", ACCESS_LINKS_FEATURE);

  return (
    <section className="w-full bg-bg-secondary py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-12">
        <div className="w-full lg:w-[46%] flex flex-col items-center lg:items-start text-center lg:text-start space-y-4">
          <h2 className="text-2xl sm:text-[2rem] leading-tight font-bold tracking-tight text-text-ink max-w-lg">
            {feature.title}
          </h2>

          <p className="text-sm leading-relaxed text-text-sub max-w-md">
            {feature.description}
          </p>

          <div className="pt-2 w-full sm:w-fit">
            <Btn
              type="secondary"
              LinkLabel={feature.ctaLabel}
              LinkTo={feature.ctaTo}
            />
          </div>
        </div>

        <div className="w-full lg:w-[52%] flex justify-center lg:justify-end">
          <div className="w-full max-w-135 rounded-3xl bg-linear-to-b from-[#e9ebfc] to-[#f2e8fc] dark:from-white/5 dark:to-white/10 p-4 sm:p-6">
            <div className="rounded-2xl bg-white dark:bg-bg-secondary p-4 space-y-2.5 shadow-2xs">
              {feature.links.map((item) => {
                const IconComponent = ICON_MAP[item.icon];

                return (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#f4f5f7] dark:bg-white/5 border border-[#cfd4df] dark:border-white/10 px-4 py-3 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <IconComponent className="w-4 h-4 text-[#4356d6] dark:text-[#8b9aff] shrink-0" />

                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-text-ink truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-text-sub mt-0.5 truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#1b8a5a] dark:text-[#4ade80] shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1b8a5a] dark:bg-[#4ade80]" />
                      {item.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
