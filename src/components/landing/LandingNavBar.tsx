import Logo from "@/assets/images/Logo.png";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { LANDING_NAV_ITEMS } from "@/constants/landing/Nav";
import Btn from "../ui/Btn";

interface LandingNavbarProps {
  onSelectNav?: (href: string) => void;
  language?: "en" | "ar";
  onToggleLanguage?: () => void;
  isDark?: boolean;
  onToggleTheme?: () => void;
}

export default function LandingNavbar({
  onSelectNav,
  language = "en",
  onToggleLanguage,
  isDark = false,
  onToggleTheme,
}: LandingNavbarProps) {
  const { pathname, hash } = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full h-15 bg-bg-secondary">
      <div className="mx-auto h-full px-8 py-4 flex items-center justify-between">
        <Link to="/" onClick={() => onSelectNav?.("/")} className="shrink-0">
          <img src={Logo} className="w-25" alt="cirvo Logo" />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex items-center justify-start gap-8"
        >
          {LANDING_NAV_ITEMS.map((item) => {
            const isHashLink = item.href.includes("#");
            const itemHash = isHashLink ? `#${item.href.split("#")[1]}` : "";
            const isHomeItem = item.href === "/" || item.href === "/home";
            const isOnHome = pathname === "/" || pathname === "/home";

            return (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === "/" || item.href === "/home"}
                onClick={() => onSelectNav?.(item.href)}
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
          })}
        </nav>

        <div className="flex items-center justify-between w-1/3">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Switch language"
            className="w-9 h-9 rounded-lg bg-bg-primary border border-[#d6d9e0] flex items-center justify-center text-xs font-semibold text-text-ink hover:border-[#6b68ed]/50 transition-colors cursor-pointer"
          >
            {language === "en" ? "EN" : "ع"}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-lg bg-bg-primary border border-[#d6d9e0] flex items-center justify-center text-text-ink hover:border-[#6b68ed]/50 transition-colors cursor-pointer"
          >
            {isDark ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </button>

          <div className="w-1/3">
            <Btn type="secondary" LinkLabel="Sign in" LinkTo="/auth/signin" />
          </div>

          <Link to="/auth/signup" className="w-1/3">
            <Btn type="main" label="Start free" />
          </Link>
        </div>
      </div>
    </header>
  );
}
