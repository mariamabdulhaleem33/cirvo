import AboutHeroSection from "@/components/landing/about/AboutHeroSection";
import OurPrinciplesSection from "@/components/landing/about/OurPrinciplesSection";
import OurStorySection from "@/components/landing/about/OurStorySection";
import TeamSection from "@/components/landing/about/TeamSection";

export default function About() {
  return (
    <main className="w-full">
      <AboutHeroSection />
      <OurStorySection />
      <OurPrinciplesSection />
      <TeamSection />
    </main>
  );
}
