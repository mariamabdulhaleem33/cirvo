import FeaturesHeroSection from "@/components/landing/features/FeaturesHeroSection";
import SixPartsSection from "@/components/landing/features/six-parts-sec/SixPartsSection";
import DetailsComparisonSection from "@/components/landing/features/DetailsComparisonSection";

export default function Features() {
  return (
    <main className="w-full">
      <FeaturesHeroSection />
      <SixPartsSection />
      <DetailsComparisonSection />
    </main>
  );
}
