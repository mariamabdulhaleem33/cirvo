import { useState } from "react";
import ComparePlansSection from "@/components/landing/pricing/ComparePlansSection";
import PricingOverviewSection from "@/components/landing/pricing/PricingOverviewSection";
import type { BillingCycle } from "@/types/landing";

export default function Pricing() {
  // One billing cycle drives both the pricing cards and the compare table.
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("month");

  return (
    <main className="w-full">
      <PricingOverviewSection
        billingCycle={billingCycle}
        onBillingCycleChange={setBillingCycle}
      />
      <ComparePlansSection billingCycle={billingCycle} />
    </main>
  );
}