import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import Logo3D from "@/assets/images/Logo3D.png";
import {
  CARD_ICON_MAP,
  EXPLORE_CARDS,
  EXPLORE_HEADER,
  FINAL_CTA_BANNER,
} from "@/constants/landing/LandingHome";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";
import Btn from "@/components/ui/Btn";

export default function ExploreAndCtaSection() {
  const exploreCards = useSiteSection("home", "exploreCards", EXPLORE_CARDS);
  const exploreHeader = useSiteSection("home", "exploreHeader", EXPLORE_HEADER);
  const finalCta = useSiteSection("home", "finalCtaBanner", FINAL_CTA_BANNER);

  return (
    <section className="w-full bg-bg-secondary py-14 sm:py-16 space-y-14 sm:space-y-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-9">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-[2rem] leading-tight font-bold tracking-tight text-text-ink">
            {exploreHeader.title}
          </h2>
          <p className="text-xs sm:text-sm text-text-sub">
            {exploreHeader.subtitle}
          </p>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute -inset-x-8 top-1/4 -translate-y-1/2 h-1.5 bg-linear-to-r from-[#2563eb] via-[#3b82f6] to-[#7b5dfa] z-0"
          />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {exploreCards.map((card) => {
              const { Icon, boxClass, iconClass } = CARD_ICON_MAP[card.icon];

              return (
                <div
                  key={card.id}
                  className="rounded-2xl border border-[#e6e8f0] dark:border-white/10 bg-white dark:bg-bg-primary p-6 flex flex-col justify-between space-y-5 shadow-[0_4px_20px_rgba(15,23,42,0.03)] dark:shadow-none"
                >
                  <div className="space-y-3">
                    <div
                      className={`w-8 h-8 rounded-lg ${boxClass} ${iconClass} flex items-center justify-center`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    <h3 className="text-md font-semibold text-text-ink">
                      {card.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-text-sub">
                      {card.description}
                    </p>
                  </div>

                  <Link
                    to={card.to}
                    className="inline-flex items-center gap-1 text-sm font-medium text-text-hint hover:underline w-fit"
                  >
                    <span>{card.linkLabel}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="relative rounded-3xl bg-card px-6 sm:px-12 py-8 sm:py-10 overflow-hidden flex flex-col md:flex-row items-center md:items-center justify-between gap-8 text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 start-1/4 w-96 h-45 rounded-full bg-[#4c3be8]/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 end-12 w-56 h-56 rounded-full bg-[#19a7e6]/20 blur-3xl"
          />

          <div className="relative z-10 max-w-lg space-y-2.5 text-center md:text-start">
            <h2 className="text-2xl sm:text-[2rem] font-bold leading-tight tracking-tight text-white">
              {finalCta.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#9ea5be]">
              {finalCta.subtitle}
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-4">
              <Link to={finalCta.primaryCta.to} className="w-full sm:w-fit">
                <Btn type="main" label={finalCta.primaryCta.label} />
              </Link>

              <Link
                to={finalCta.secondaryCta.to}
                className="w-full sm:w-fit inline-flex items-center justify-center h-10 px-4 rounded-lg border border-white/15 bg-none text-xs font-medium text-white/90 hover:bg-[#191f38] transition-colors"
              >
                {finalCta.secondaryCta.label}
              </Link>
            </div>
          </div>

          <img
            src={Logo3D}
            alt="cirvo logo"
            className="w-40 sm:w-auto sm:max-w-55 shrink-0"
          />
        </div>
      </div>
    </section>
  );
}
