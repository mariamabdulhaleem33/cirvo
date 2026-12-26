import {
  TRUSTED_BY_LABEL,
  TRUSTED_BY_ORGS,
} from "@/constants/landing/LandingHome";
import { useSettings } from "@/context/SettingsContext";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

export default function TrustedBySection() {
  const { t } = useSettings();

  const orgs = useSiteSection("home", "trustedByOrgs", TRUSTED_BY_ORGS);
  const label = useSiteSection("home", "trustedByLabel", TRUSTED_BY_LABEL);

  return (
    <section
      aria-label={t("Trusted teams and academies", "فرق وأكاديميات تثق بنا")}
      className="w-full bg-bg-secondary border-b border-[#eef0f6] dark:border-white/10 py-6"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-8">
        <span className="text-xs font-semibold tracking-wide uppercase text-text-sub/70 shrink-0">
          {label}
        </span>
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-6 gap-y-2">
          {orgs.map((orgName) => (
            <span
              key={orgName}
              className="text-sm font-medium tracking-tight text-text-sub/80 whitespace-nowrap select-none"
            >
              {orgName}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
