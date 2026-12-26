import { PRICING_OVERVIEW_DATA } from "@/constants/landing/Pricing";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";
import type { BillingCycle } from "@/types/landing";
import PricingCards from "@/components/ui/PricingCards";

interface PricingOverviewSectionProps {
  billingCycle: BillingCycle;
  onBillingCycleChange: (cycle: BillingCycle) => void;
}

export default function PricingOverviewSection({
  billingCycle,
  onBillingCycleChange,
}: PricingOverviewSectionProps) {
  const overview = useSiteSection("pricing", "overview", PRICING_OVERVIEW_DATA);

  return (
    <section className="w-full bg-hero-section pt-12 sm:pt-14 pb-14 sm:pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight text-text-ink leading-tight">
            {overview.heading}
          </h1>
          <p className="text-sm sm:text-base text-text-sub">
            {overview.subheading}
          </p>
        </div>

        <div className="flex justify-center">
          <div className="inline-flex flex-wrap justify-center items-center gap-1 rounded-xl bg-white dark:bg-bg-secondary p-1.5 shadow-[0_4px_16px_rgba(15,23,42,0.05)] dark:shadow-none border border-[#e6ebf5] dark:border-white/10">
            {overview.billingOptions.map((option) => {
              const isActive = billingCycle === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onBillingCycleChange(option.id)}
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
          <PricingCards id={billingCycle} />
        </div>
      </div>
    </section>
  );
}
