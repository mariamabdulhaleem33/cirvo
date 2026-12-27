import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { HOW_WE_PROTECT_DATA } from "@/constants/landing/Security";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

export default function HowWeProtectSection() {
  const { heading, columns, vulnerabilityBanner } =
    useSiteSection("security", "howWeProtect", HOW_WE_PROTECT_DATA);

  return (
    <section className="w-full bg-white dark:bg-bg-secondary py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <h2 className="text-center text-2xl sm:text-[2.1rem] font-bold tracking-tight text-text-ink">
          {heading}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {columns.map((column) => (
            <div
              key={column.id}
              className="rounded-2xl bg-bg-primary p-6 sm:p-8 flex flex-col justify-center space-y-6"
            >
              {column.items.map((text, idx) => (
                <div
                  key={`${column.id}-${idx}`}
                  className="flex items-start gap-4"
                >
                  <span className="mt-0.5 w-6 h-6 rounded-full bg-button-gradient text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                  </span>
                  <p className="text-xs sm:text-sm leading-relaxed text-text-ink">
                    {text}
                  </p>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-bg-primary px-6 py-6 sm:px-8 sm:py-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="text-sm sm:text-base font-bold text-text-ink">
              {vulnerabilityBanner.title}
            </h3>
            <p className="text-xs sm:text-[13px] text-text-sub">
              {vulnerabilityBanner.description}
            </p>
          </div>

          <Link
            to={vulnerabilityBanner.ctaHref}
            className="inline-flex items-center justify-center rounded-lg border border-[#cbd5e1] dark:border-white/15 bg-white dark:bg-white/5 px-4 py-2 text-xs font-medium text-text-ink hover:border-[#2589f5] hover:text-[#2589f5] dark:hover:text-[#6ea8ff] transition-colors shrink-0 self-start sm:self-center"
          >
            {vulnerabilityBanner.ctaLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
