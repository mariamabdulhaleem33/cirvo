import { useState } from "react";
import Logo from "@/assets/images/Logo.png";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, Moon, Sun, X } from "lucide-react";
import { LANDING_NAV_ITEMS } from "@/constants/landing/Nav";
import { useLocalized, useSettings } from "@/context/useSettings";
import Btn from "../ui/Btn";

interface LandingNavbarProps {
  onSelectNav?: (href: string) => void;
}

export default function LandingNavbar({ onSelectNav }: LandingNavbarProps) {
  const { pathname, hash } = useLocation();
  const { isDark, toggleTheme, toggleLanguage, isRtl, t } = useSettings();
  const navItems = useLocalized(LANDING_NAV_ITEMS);
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderLink = (item: { label: string; href: string }, onClick?: () => void) => {
    const isHashLink = item.href.includes("#");
    const itemHash = isHashLink ? `#${item.href.split("#")[1]}` : "";
    const isHomeItem = item.href === "/";
    const isOnHome = pathname === "/";

    return (
      <NavLink
        key={item.href}
        to={item.href}
        end={item.href === "/"}
        onClick={() => {
          onSelectNav?.(item.href);
          onClick?.();
        }}
        className={({ isActive }) => {
          const reallyActive = isHashLink
            ? isOnHome && hash === itemHash
            : isHomeItem
              ? isOnHome
              : isActive;

          return `text-sm font-medium transition-colors ${
            reallyActive
              ? "text-button-gradient hover:text-button-gradient/30 font-semibold"
              : "text-text-sub hover:text-button-gradient"
          }`;
        }}
      >
        {item.label}
      </NavLink>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full min-h-15 bg-bg-secondary border-b border-transparent dark:border-white/10">
      <div className="mx-auto h-full max-w-7xl px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex items-center justify-between gap-3">
        <Link
          to="/"
          onClick={() => onSelectNav?.("/")}
          className="shrink-0"
        >
          <img src={Logo} className="w-20 sm:w-25" alt="cirvo Logo" />
        </Link>

        {                 }
        <nav
          aria-label={t("Primary navigation", "التنقل الرئيسي")}
          className="hidden lg:flex items-center justify-start gap-6 xl:gap-8"
        >
          {navItems.map((item) => renderLink(item))}
        </nav>

        {                     }
        <div className="hidden lg:flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={t("Switch language", "تبديل اللغة")}
            className="w-9 h-9 rounded-lg bg-bg-primary border border-[#d6d9e0] dark:border-white/15 flex items-center justify-center text-xs font-semibold text-text-ink hover:border-[#6b68ed]/50 transition-colors cursor-pointer"
          >
            {isRtl ? "EN" : "ع"}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-lg bg-bg-primary border border-[#d6d9e0] dark:border-white/15 flex items-center justify-center text-text-ink hover:border-[#6b68ed]/50 transition-colors cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <div className={isRtl ? "w-28" : "w-24"}>
            <Btn
              type="secondary"
              LinkLabel={t("Sign in", "تسجيل الدخول")}
              LinkTo="/auth/signin"
              className="whitespace-nowrap"
            />
          </div>

          <Link to="/auth/register-company" className="w-24">
            <Btn type="main" label={t("Start free", "ابدأ مجانًا")} />
          </Link>
        </div>

        {                    }
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={t("Switch language", "تبديل اللغة")}
            className="w-9 h-9 rounded-lg bg-bg-primary border border-[#d6d9e0] dark:border-white/15 flex items-center justify-center text-xs font-semibold text-text-ink hover:border-[#6b68ed]/50 transition-colors cursor-pointer"
          >
            {isRtl ? "EN" : "ع"}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-lg bg-bg-primary border border-[#d6d9e0] dark:border-white/15 flex items-center justify-center text-text-ink hover:border-[#6b68ed]/50 transition-colors cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="w-9 h-9 rounded-lg bg-bg-primary border border-[#d6d9e0] dark:border-white/15 flex items-center justify-center text-text-ink hover:border-[#6b68ed]/50 transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {                 }
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#e6e9f2] dark:border-white/10 bg-bg-secondary px-4 sm:px-6 py-4 max-h-[calc(100dvh-4.5rem)] overflow-y-auto">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-4 pb-4"
          >
            {navItems.map((item) => renderLink(item, () => setMobileOpen(false)))}
          </nav>
          <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t border-[#eef1f6] dark:border-white/10">
            <Btn
              type="secondary"
              LinkLabel={t("Sign in", "تسجيل الدخول")}
              LinkTo="/auth/signin"
              onClick={() => setMobileOpen(false)}
              className="sm:flex-1"
            />
            <Link
              to="/auth/register-company"
              onClick={() => setMobileOpen(false)}
              className="sm:flex-1"
            >
              <Btn type="main" label={t("Start free", "ابدأ مجانًا")} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
