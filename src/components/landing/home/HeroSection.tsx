import { Link } from "react-router-dom";
import { HERO_DATA } from "@/constants/landing/LandingHome";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";
import Btn from "../../ui/Btn";
import VirtualOfficeScene from "@/components/ui/VirtualOfficeScene";

export default function HeroSection() {
  const hero = useSiteSection("home", "hero", HERO_DATA);

  return (
    <section className="w-full bg-hero-section py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-12">
        <div className="w-full lg:w-[46%] flex flex-col items-center lg:items-start text-center lg:text-start space-y-6">
          <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] leading-[1.15] lg:leading-[1.08] font-bold tracking-tight text-text-ink">
            {hero.title}
          </h1>

          <p className="text-sm leading-relaxed text-text-sub max-w-xl">
            {hero.subtitle}
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-1 w-full sm:w-auto">
            <Link to={hero.primaryCta.to} className="w-full sm:w-fit">
              <Btn type="main" label={hero.primaryCta.label} />
            </Link>
            <div className="w-full sm:w-fit">
              <Btn
                type="secondary"
                LinkLabel={hero.secondaryCta.label}
                LinkTo={hero.secondaryCta.to}
              />
            </div>
          </div>
        </div>

        <div className="w-full lg:w-[54%] flex justify-center lg:justify-end">
          <div className="relative w-full max-w-155 overflow-hidden">
            <VirtualOfficeScene />

            <div className="absolute top-3 start-3 sm:top-4 sm:start-4 rounded-xl bg-white/95 dark:bg-[#151a2e]/95 px-3 sm:px-3.5 py-2 shadow-md flex items-start gap-2 max-w-[75%]">
              <span className="mt-1.5 w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-text-ink leading-tight">
                  {hero.joinedBadge.title}
                </p>
                <p className="text-[10px] sm:text-[11px] text-text-sub mt-0.5">
                  {hero.joinedBadge.meta}
                </p>
              </div>
            </div>

            <div className="absolute bottom-3 end-3 sm:bottom-4 sm:end-4 rounded-xl bg-white/95 dark:bg-[#151a2e]/95 px-3 sm:px-3.5 py-2 shadow-md flex items-start gap-2 max-w-[75%]">
              <span className="mt-1.5 w-2 h-2 rounded-full bg-blue-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-text-ink leading-tight">
                  {hero.recordingBadge.title}
                </p>
                <p className="text-[10px] sm:text-[11px] text-text-sub mt-0.5">
                  {hero.recordingBadge.meta}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
