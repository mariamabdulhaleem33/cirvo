import type { LandingNavItem } from "@/types/landing";

export const LANDING_NAV_ITEMS: { en: LandingNavItem[]; ar: LandingNavItem[] } = {
  en: [
    { label: "Home", href: "/home" },
    { label: "Features", href: "features" },
    { label: "About", href: "about" },
    { label: "Pricing", href: "pricing" },
    { label: "Security", href: "security" },
    { label: "Help", href: "help" },
  ],
  ar: [
    { label: "الرئيسية", href: "/home" },
    { label: "المميزات", href: "features" },
    { label: "من نحن", href: "about" },
    { label: "الأسعار", href: "pricing" },
    { label: "الأمان", href: "security" },
    { label: "المساعدة", href: "help" },
  ],
};
