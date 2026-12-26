import { useState } from "react";
import { Lock, Shield, Star } from "lucide-react";
import { OUR_PRINCIPLES_DATA } from "@/constants/landing/About";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";
import type { PrincipleIconType } from "@/types/landing";

const PRINCIPLE_ICON_MAP: Record<PrincipleIconType, typeof Shield> = {
  shield: Shield,
  lock: Lock,
  star: Star,
};

export default function OurPrinciplesSection() {
  const principles = useSiteSection("about", "ourPrinciples", OUR_PRINCIPLES_DATA);
  const [activeId, setActiveId] = useState(principles.items[0].id);

  const activeItem =
    principles.items.find((item) => item.id === activeId) ??
    principles.items[0];

  return (
    <section className="w-full bg-bg-primary py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <h2 className="text-center text-2xl sm:text-[2.15rem] font-bold tracking-tight text-text-ink">
          {principles.heading}
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-4 flex flex-col justify-between gap-4">
            {principles.items.map((item) => {
              const Icon = PRINCIPLE_ICON_MAP[item.icon];
              const isActive = item.id === activeItem.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`w-full text-start rounded-2xl bg-white dark:bg-bg-secondary px-5 py-5 flex items-center gap-4 transition-all cursor-pointer ${
                    isActive
                      ? "border-[1.5px] border-[#2563eb] shadow-[0_6px_20px_rgba(37,99,235,0.08)]"
                      : "border border-transparent dark:border-white/10 hover:border-[#dbe3f0] dark:hover:border-white/20"
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.iconBgClass} ${item.iconColorClass}`}
                  >
                    <Icon className="w-4.5 h-4.5" />
                  </span>

                  <div className="space-y-0.5 min-w-0">
                    <h3 className="text-sm sm:text-[15px] font-bold text-text-ink">
                      {item.title}
                    </h3>
                    <p className="text-xs text-text-sub">{item.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 relative overflow-hidden rounded-3xl bg-card text-white p-6 sm:p-9 flex flex-col justify-between gap-8 shadow-[0_20px_50px_rgba(5,11,33,0.18)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -end-24 w-80 h-80 rounded-full bg-[#4f6d9a]/40 blur-3xl"
            />

            <div className="relative z-10 space-y-4">
              <span className="text-xs font-semibold text-text-ink-light">
                {activeItem.title}
              </span>

              <h3 className="text-lg md:text-[1.5rem] font-bold leading-snug tracking-tight">
                {activeItem.headline}{" "}
                {activeItem.headlineMuted && (
                  <span className="text-text-placeholder">
                    {activeItem.headlineMuted}
                  </span>
                )}
              </h3>
            </div>

            <div className="relative z-10 rounded-2xl bg-white/6 border border-white/10 p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-5 space-y-2">
                <h4 className="text-xs font-bold text-white">
                  {activeItem.productLabel}
                </h4>
                <p className="text-[11px] sm:text-xs leading-relaxed text-white/70">
                  {activeItem.productDescription}
                </p>
              </div>

              <div className="sm:col-span-7 space-y-3.5">
                {activeItem.bars.map((bar) => (
                  <div key={bar.id} className="space-y-1.5">
                    <span className="text-[11px] text-white/75 block">
                      {bar.label}
                    </span>
                    <div className="w-full h-1.5 rounded-full bg-white/70 overflow-hidden">
                      <div
                        style={{ width: `${bar.percent}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${bar.colorClass}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
