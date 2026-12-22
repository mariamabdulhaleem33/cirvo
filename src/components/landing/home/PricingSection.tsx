
import PricingCards from "@/components/ui/PricingCards";
import { PRICING_HEADER } from "@/constants/landing/LandingHome";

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
        <PricingCards id="month"/>
      </div>
    </section>
  );
}
