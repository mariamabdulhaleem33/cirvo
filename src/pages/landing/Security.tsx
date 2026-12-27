import { Outlet, useMatch } from "react-router-dom";
import SecurityHeroSection from "@/components/landing/security/SecurityHeroSection";
import HowWeProtectSection from "@/components/landing/security/HowWeProtectSection";

export default function Security() {
  const isContactRoute = useMatch("/security/contact");

  if (isContactRoute) {
    return <Outlet />;
  }

  return (
    <main className="w-full">
      <SecurityHeroSection />
      <HowWeProtectSection />
      <Outlet />
    </main>
  );
}
