import { ABOUT_HERO_DATA } from "@/constants/landing/About";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

export default function AboutHeroSection() {
  const hero = useSiteSection("about", "hero", ABOUT_HERO_DATA);

  return (
    <section className="w-full bg-hero-section pt-12 pb-14 sm:pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center space-y-5">
        <span className="inline-flex items-center rounded-full bg-[#dde2fc] dark:bg-[#4f56d3]/20 px-3.5 py-1 text-[11px] font-medium text-[#4f56d3] dark:text-[#a5a0ff]">
          {hero.pill}
        </span>

        <h1 className="max-w-3xl text-3xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.12] tracking-tight text-text-ink">
          {hero.title}
        </h1>

        <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-text-sub">
          {hero.subtitle}
        </p>

        <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 pt-6">
          {hero.stats.map((stat) => (
            <div
              key={stat.id}
              className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 px-4 sm:px-6 py-6 sm:py-7 flex flex-col items-center justify-center space-y-2 shadow-[0_6px_24px_rgba(37,56,128,0.04)] dark:shadow-none"
            >
              <span className="text-2xl sm:text-3xl lg:text-[2.1rem] font-bold leading-none tracking-tight text-[#3d52e8] dark:text-[#8b9aff]">
                {stat.value}
              </span>
              <span className="text-xs font-medium text-text-sub">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
