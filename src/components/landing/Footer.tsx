import { Link } from "react-router-dom";
import Logo from "@/assets/images/Logo.png";
import { FOOTER_COLUMNS } from "@/constants/landing/LandingHome";

export default function Footer() {
  return (
    <footer className="w-full bg-bg-secondary border-t border-[#e5e7eb] py-12 px-8">
      <div className="max-w-7xl mx-auto flex items-start justify-between">
        <div className="space-y-3">
          <img src={Logo} alt="cirvo Logo" className="w-20 object-contain" />
          <p className="text-xs leading-relaxed text-text-sub">
            A virtual office with attendance you can trust.
          </p>
        </div>

        <div className="w-2/3 flex items-start justify-between">
          {FOOTER_COLUMNS.map((col) => (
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
    </footer>
  );
}
