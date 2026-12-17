import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import Logo3D from "@/assets/images/Logo3D.png";
import {
  CARD_ICON_MAP,
  EXPLORE_CARDS,
  FINAL_CTA_BANNER,
} from "@/constants/landing/LandingHome";
import Btn from "@/components/ui/Btn";

export default function ExploreAndCtaSection() {
  return (
    <section className="w-full bg-bg-secondary py-16 space-y-16 px-8">
      <div className="max-w-6xl mx-auto space-y-9">
        <h2 className="text-center text-[2rem] leading-tight font-bold tracking-tight text-text-ink">
          Learn more about Cirvo
        </h2>

        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute -inset-x-8 top-1/4 -translate-y-1/2 h-1.5 bg-linear-to-r from-[#2563eb] via-[#3b82f6] to-[#7b5dfa] z-0"
          />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {EXPLORE_CARDS.map((card) => {
              const { Icon, boxClass, iconClass } = CARD_ICON_MAP[card.icon];

              return (
                <div
                  key={card.id}
                  className="rounded-2xl border border-[#e6e8f0] bg-white p-6 flex flex-col justify-between space-y-5 shadow-[0_4px_20px_rgba(15,23,42,0.03)]"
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

      <div className=" mx-auto">
        <div className="relative rounded-3xl bg-card px-8 sm:px-12 py-8 overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-8 text-white ">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 left-1/4 w-96 h-45 rounded-full bg-[#4c3be8]/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 right-12 w-56 h-56 rounded-full bg-[#19a7e6]/20 blur-3xl"
          />

          <div className="relative z-10 max-w-lg space-y-2.5">
            <h2 className="text-2xl sm:text-[2rem] font-bold leading-tight tracking-tight text-white">
              {FINAL_CTA_BANNER.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#9ea5be]">
              {FINAL_CTA_BANNER.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-4">
              <Link to={FINAL_CTA_BANNER.primaryCta.to}>
                <Btn type="main" label={FINAL_CTA_BANNER.primaryCta.label} />
              </Link>

              <Link
                to={FINAL_CTA_BANNER.secondaryCta.to}
                className="inline-flex items-center justify-center h-10 px-4 rounded-lg border border-white/15 bg-none text-xs font-medium text-white/90 hover:bg-[#191f38] transition-colors"
              >
                {FINAL_CTA_BANNER.secondaryCta.label}
              </Link>
            </div>
          </div>

          <img src={Logo3D} alt="cirvo logo" className="max-w-55" />
        </div>
      </div>
    </section>
  );
}
