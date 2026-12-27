import VirtualOfficeScene from "@/components/ui/VirtualOfficeScene";
import { FEATURES_HERO_DATA } from "@/constants/landing/Features";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

export default function FeaturesHeroSection() {
  const hero = useSiteSection("features", "hero", FEATURES_HERO_DATA);

  return (
    <section className="w-full bg-hero-section pt-10 pb-14 sm:pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center space-y-5">
        <span className="inline-flex items-center rounded-full bg-[#eceaff] dark:bg-[#5446e5]/20 px-3.5 py-1 text-[11px] font-medium text-[#5446e5] dark:text-[#a5a0ff]">
          {hero.pill}
        </span>

        <h1 className="max-w-2xl text-3xl sm:text-[2.65rem] font-bold leading-[1.15] tracking-tight text-text-ink">
          {hero.title}
        </h1>

        <p className="max-w-lg text-xs sm:text-sm leading-relaxed text-text-sub">
          {hero.subtitle}
        </p>

        <div className="w-full max-w-2xl pt-3">
          <VirtualOfficeScene />
        </div>
      </div>
    </section>
  );
}
