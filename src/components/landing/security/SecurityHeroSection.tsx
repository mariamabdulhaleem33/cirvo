import {
  Clock,
  FileSpreadsheet,
  HardDrive,
  KeyRound,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { SECURITY_HERO_DATA } from "@/constants/landing/Security";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";
import type { SecurityIconType } from "@/types/landing";

const SECURITY_ICON_MAP: Record<SecurityIconType, typeof ShieldCheck> = {
  "lock-key": KeyRound,
  shield: ShieldCheck,
  "audit-log": FileSpreadsheet,
  drive: HardDrive,
  phone: Phone,
  retention: Clock,
};

export default function SecurityHeroSection() {
  const hero = useSiteSection("security", "hero", SECURITY_HERO_DATA);

  return (
    <section className="w-full bg-hero-section pt-12 pb-14 sm:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <div className="flex flex-col items-center text-center space-y-4">
          <span className="inline-flex items-center rounded-full bg-[#dde2fc] dark:bg-[#4f56d3]/20 px-3.5 py-1 text-[11px] font-medium text-[#4f56d3] dark:text-[#a5a0ff]">
            {hero.pill}
          </span>

          <h1 className="max-w-3xl text-3xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.12] tracking-tight text-text-ink">
            {hero.title}
          </h1>

          <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-text-sub">
            {hero.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {hero.features.map((item) => {
            const Icon = SECURITY_ICON_MAP[item.icon];

            return (
              <article
                key={item.id}
                className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 sm:p-7 space-y-4 shadow-[0_6px_24px_rgba(37,56,128,0.04)] dark:shadow-none"
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.iconBgClass} ${item.iconColorClass}`}
                >
                  <Icon className="w-4 h-4 stroke-2" />
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-sm sm:text-[15px] font-bold text-text-ink">
                    {item.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-text-sub">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
