import {
  ACCESS_LINKS_FEATURE,
  ICON_MAP,
} from "@/constants/landing/LandingHome";
import Btn from "../../ui/Btn";

export default function AccessLinksSection() {
  return (
    <section className="w-full bg-bg-secondary py-16">
      <div className="max-w-7xl mx-auto px-8 flex items-center justify-between gap-12">
        <div className="w-[46%] flex flex-col items-start space-y-4">
          <h2 className="text-[2rem] leading-tight font-bold tracking-tight text-text-ink max-w-lg">
            {ACCESS_LINKS_FEATURE.title}
          </h2>

          <p className="text-sm leading-relaxed text-text-sub max-w-md">
            {ACCESS_LINKS_FEATURE.description}
          </p>

          <div className="pt-2 w-fit">
            <Btn
              type="secondary"
              LinkLabel={ACCESS_LINKS_FEATURE.ctaLabel}
              LinkTo={ACCESS_LINKS_FEATURE.ctaTo}
            />
          </div>
        </div>

        <div className="w-[52%] flex justify-end">
          <div className="w-full max-w-135 rounded-3xl bg-linear-to-b from-[#e9ebfc] to-[#f2e8fc] p-6">
            <div className="rounded-2xl bg-white p-4 space-y-2.5 shadow-2xs">
              {ACCESS_LINKS_FEATURE.links.map((item) => {
                const IconComponent = ICON_MAP[item.icon];

                return (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#f4f5f7] border border-[#cfd4df] px-4 py-3 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <IconComponent className="w-4 h-4 text-[#4356d6] shrink-0" />

                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-text-ink truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-text-sub mt-0.5 truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#1b8a5a] shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1b8a5a]" />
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
