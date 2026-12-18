import { useState } from "react";
import {
  PRICING_OVERVIEW_DATA,
} from "@/constants/landing/Pricing";
import type { BillingCycle } from "@/types/landing";
import PricingCards from "@/components/ui/PricingCards";

export default function PricingOverviewSection() {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("month");


  return (
    <section className="w-full bg-hero-section pt-14 pb-20">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="text-3xl sm:text-[3.25rem] font-bold tracking-tight text-text-ink leading-tight">
            {PRICING_OVERVIEW_DATA.heading}
          </h1>
          <p className="text-sm sm:text-base text-text-sub">
            {PRICING_OVERVIEW_DATA.subheading}
          </p>
        </div>

        <div className="flex justify-center">
          <div className="inline-flex items-center gap-1 rounded-xl bg-white p-1.5 shadow-[0_4px_16px_rgba(15,23,42,0.05)] border border-[#e6ebf5]">
            {PRICING_OVERVIEW_DATA.billingOptions.map((option) => {
              const isActive = billingCycle === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setBillingCycle(option.id)}
                  className={`rounded-lg px-4 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? "bg-button-gradient text-white shadow-xs"
                      : "text-text-sub hover:text-text-ink"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2">
            <PricingCards id={billingCycle}/>
        </div>
      </div>
    </section>
  );
}