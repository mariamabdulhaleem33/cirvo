import { ABOUT_HERO_DATA } from "@/constants/landing/About";

export default function AboutHeroSection() {
  return (
    <section className="w-full bg-hero-section pt-12 pb-16">
      <div className="max-w-6xl mx-auto px-8 sm:px-8 flex flex-col items-center text-center space-y-5">
        <span className="inline-flex items-center rounded-full bg-[#dde2fc] px-3.5 py-1 text-[11px] font-medium text-[#4f56d3]">
          {ABOUT_HERO_DATA.pill}
        </span>

        <h1 className="max-w-3xl text-3xl sm:text-[3.25rem] font-bold leading-[1.12] tracking-tight text-text-ink">
          {ABOUT_HERO_DATA.title}
        </h1>

        <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-text-sub">
          {ABOUT_HERO_DATA.subtitle}
        </p>

        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-6">
          {ABOUT_HERO_DATA.stats.map((stat) => (
            <div
              key={stat.id}
              className="rounded-2xl bg-white border border-[#e8ecf5] px-6 py-7 flex flex-col items-center justify-center space-y-2 shadow-[0_6px_24px_rgba(37,56,128,0.04)]"
            >
              <span className="text-3xl sm:text-[2.1rem] font-bold leading-none tracking-tight text-[#3d52e8]">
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