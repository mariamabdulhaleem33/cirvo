import PricingCards from "@/components/ui/PricingCards";
import { PRICING_HEADER } from "@/constants/landing/LandingHome";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

export default function PricingSection() {
  const header = useSiteSection("home", "pricingHeader", PRICING_HEADER);

  return (
    <section id="pricing" className="w-full bg-bg-primary py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-[2rem] leading-tight font-bold tracking-tight text-text-ink">
            {header.title}
          </h2>
          <p className="text-xs sm:text-sm text-text-sub">{header.subtitle}</p>
        </div>
        <PricingCards id="month" />
      </div>
    </section>
  );
}
