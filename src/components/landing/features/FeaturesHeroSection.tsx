import VirtualOfficeScene from "@/components/ui/VirtualOfficeScene";
import { FEATURES_HERO_DATA } from "@/constants/landing/Features";


export default function FeaturesHeroSection() {
  return (
    <section className="w-full bg-linear-to-r from-[#f7f7fc] via-[#f2f4fd] to-[#d9e8fc] pt-10 pb-16">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 flex flex-col items-center text-center space-y-5">
        <span className="inline-flex items-center rounded-full bg-[#eceaff] px-3.5 py-1 text-[11px] font-medium text-[#5446e5]">
          {FEATURES_HERO_DATA.pill}
        </span>

        <h1 className="max-w-2xl text-3xl sm:text-[2.65rem] font-bold leading-[1.15] tracking-tight text-text-ink">
          {FEATURES_HERO_DATA.title}
        </h1>

        <p className="max-w-lg text-xs sm:text-sm leading-relaxed text-text-sub">
          {FEATURES_HERO_DATA.subtitle}
        </p>

        <div className="w-full max-w-2xl pt-3">
          <VirtualOfficeScene/>
        </div>
      </div>
    </section>
  );
}