import HeroSection from "@/components/landing/home/HeroSection";
import TrustedBySection from "@/components/landing/home/TrustedBySection";
import WorkflowStepsSection from "@/components/landing/home/WorkflowStepsSection";
import AttendanceFeatureSection from "@/components/landing/home/AttendanceFeatureSection";
import DriveRecordingsSection from "@/components/landing/home/DriveRecordingsSection";
import AccessLinksSection from "@/components/landing/home/AccessLinksSection";
import RolesSection from "@/components/landing/home/RolesSection";
import PricingSection from "@/components/landing/home/PricingSection";
import FaqSection from "@/components/landing/home/FaqSection";
import TestimonialsSection from "@/components/landing/home/TestimonialsSection";
import ExploreAndCtaSection from "@/components/landing/home/ExploreAndCtaSection";

export default function Home() {
  return (
    <div className="w-full">
      <HeroSection />
      <TrustedBySection />
      <WorkflowStepsSection />
      <AttendanceFeatureSection />
      <DriveRecordingsSection />
      <AccessLinksSection />
      <RolesSection />
      <PricingSection />
      <FaqSection />
      <TestimonialsSection />
      <ExploreAndCtaSection /> 
    </div>
  );
}
