import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { PRICING_HEADER, PRICING_PLANS } from "@/constants/landing/LandingHome";

export default function PricingSection() {
  return (
    <section id="pricing" className="w-full bg-bg-primary py-20">
      <div className="max-w-6xl mx-auto px-8 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-[2rem] leading-tight font-bold tracking-tight text-text-ink">
            {PRICING_HEADER.title}
          </h2>
          <p className="text-xs sm:text-sm text-text-sub">
            {PRICING_HEADER.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-6 items-stretch">
          {PRICING_PLANS.map((plan) => {
            const isHighlighted = Boolean(plan.highlighted);

            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-7 flex flex-col justify-between transition-shadow ${
                  isHighlighted
                    ? "bg-[#05091d] text-white shadow-[0_20px_45px_rgba(5,9,29,0.25)]"
                    : "bg-white text-text-ink border border-[#e3e7f0]"
                }`}
              >
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    {plan.badge && (
                      <span className="inline-block rounded-full bg-[#4b3fe0] px-3 py-1 text-[11px] font-semibold text-white mb-1">
                        {plan.badge}
                      </span>
                    )}

                    <h3
                      className={`text-sm font-semibold ${
                        isHighlighted ? "text-white" : "text-text-ink"
                      }`}
                    >
                      {plan.name}
                    </h3>

                    <p
                      className={`text-xs leading-relaxed ${
                        isHighlighted ? "text-white/70" : "text-text-sub"
                      }`}
                    >
                      {plan.subtitle}
                    </p>
                  </div>

                  <div className="flex items-baseline gap-1.5 pt-1">
                    <span
                      className={`text-4xl font-bold tracking-tight ${
                        isHighlighted ? "text-white" : "text-text-ink"
                      }`}
                    >
                      {plan.price}
                    </span>
                    <span
                      className={`text-xs ${
                        isHighlighted ? "text-white/65" : "text-text-sub"
                      }`}
                    >
                      {plan.period}
                    </span>
                  </div>

                  <ul className="space-y-3 pt-1">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-xs leading-relaxed"
                      >
                        <Check
                          className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                            isHighlighted
                              ? "text-text-ink-light"
                              : "text-text-hint"
                          }`}
                        />
                        <span
                          className={
                            isHighlighted
                              ? "text-text-ink-light"
                              : "text-text-ink"
                          }
                        >
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={plan.ctaTo}
                  className={`mt-8 w-full h-10 rounded-lg text-xs font-medium flex items-center justify-center transition-all ${
                    isHighlighted
                      ? "bg-linear-to-r from-[#5b4df5] via-[#3b72f6] to-[#2684ff] text-white hover:opacity-95"
                      : "bg-white text-text-ink border border-[#d6dae4] hover:border-[#b7becf] hover:bg-[#f9fafc]"
                  }`}
                >
                  {plan.ctaLabel}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
