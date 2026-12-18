import ComparePlansSection from "@/components/landing/pricing/ComparePlansSection";
import PricingOverviewSection from "@/components/landing/pricing/PricingOverviewSection";

export default function Pricing() {
  return (
    <main className="w-full">
      <PricingOverviewSection />
      <ComparePlansSection />
    </main>
  );
}