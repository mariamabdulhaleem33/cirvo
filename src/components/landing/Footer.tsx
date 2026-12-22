import { Link } from "react-router-dom";
import Logo from "@/assets/images/Logo.png";
import {
  FOOTER_COLUMNS,
  FOOTER_META,
} from "@/constants/landing/LandingHome";
import { useLocalized } from "@/context/SettingsContext";

export default function Footer() {
  const columns = useLocalized(FOOTER_COLUMNS);
  const meta = useLocalized(FOOTER_META);

  return (
    <footer className="w-full bg-bg-secondary border-t border-[#e5e7eb] dark:border-white/10 py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center md:items-start justify-between gap-10">
        <div className="space-y-3 text-center md:text-start shrink-0">
          <img
            src={Logo}
            alt="cirvo Logo"
            className="w-20 object-contain mx-auto md:mx-0"
          />
          <p className="text-xs leading-relaxed text-text-sub max-w-60">
            {meta.tagline}
          </p>
        </div>

        <div className="w-full md:w-2/3 grid grid-cols-2 sm:grid-cols-3 gap-8 text-center md:text-start">
          {columns.map((col) => (
            <div key={col.heading} className="space-y-3">
              <h3 className="text-xs font-bold text-text-ink">{col.heading}</h3>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-xs text-text-sub hover:text-text-ink transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-[#eef1f6] dark:border-white/10 text-center">
        <p className="text-[11px] text-text-sub">{meta.copyright}</p>
      </div>
    </footer>
  );
}
