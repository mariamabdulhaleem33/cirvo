import { TRUSTED_BY_ORGS } from "@/constants/landing/LandingHome";

export default function TrustedBySection() {
  return (
    <section
      aria-label="Trusted teams and academies"
      className="w-full bg-bg-secondary border-b border-[#eef0f6] py-6"
    >
      <div className="max-w-7xl mx-auto px-8 flex items-center justify-between gap-8">
        {TRUSTED_BY_ORGS.map((orgName) => (
          <span
            key={orgName}
            className="text-sm font-medium tracking-tight text-text-sub/80 whitespace-nowrap select-none"
          >
            {orgName}
          </span>
        ))}
      </div>
    </section>
  );
}
