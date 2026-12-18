import { useMemo, useState } from "react";
import {
  ClipboardCheck,
  HardDrive,
  Receipt,
  Scan,
  Search,
  Star,
  TrendingUp,
} from "lucide-react";
import {
  HELP_HERO_DATA,
} from "@/constants/landing/Help";
import type { HelpCategoryIconType } from "@/types/landing";

const HELP_ICON_MAP: Record<HelpCategoryIconType, typeof Star> = {
  star: Star,
  office: Scan,
  attendance: ClipboardCheck,
  reports: TrendingUp,
  drive: HardDrive,
  billing: Receipt,
};

export default function HelpHeroSection() {
  const [query, setQuery] = useState("");

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HELP_HERO_DATA.categories;

    return HELP_HERO_DATA.categories.filter(
      (cat) =>
        cat.title.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.keywords.some((kw) => kw.toLowerCase().includes(q))
    );
  }, [query]);

  return (
    <section className="w-full bg-hero-section pt-12 pb-20">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 space-y-10">
        <div className="flex flex-col items-center text-center space-y-4">
          <span className="inline-flex items-center rounded-full bg-[#dde2fc] px-3.5 py-1 text-[11px] font-medium text-[#4f56d3]">
            {HELP_HERO_DATA.pill}
          </span>

          <h1 className="max-w-3xl text-3xl sm:text-[3.25rem] font-bold leading-[1.12] tracking-tight text-text-ink">
            {HELP_HERO_DATA.title}
          </h1>

          <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-text-sub">
            {HELP_HERO_DATA.subtitle}
          </p>

          <div className="w-full max-w-xl pt-2">
            <div className="relative">
              <Search className="w-4 h-4 text-text-sub pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={HELP_HERO_DATA.searchPlaceholder}
                aria-label="Search help guides"
                className="w-full h-12 rounded-xl bg-white border border-[#dde3ef] pl-11 pr-4 text-sm text-text-ink placeholder:text-text-sub shadow-[0_6px_24px_rgba(37,56,128,0.04)] focus:outline-none focus:border-[#4f46e5]"
              />
            </div>
          </div>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#e8ecf5] p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-text-ink">
              No matching topics found
            </p>
            <p className="text-xs text-text-sub">
              Try searching for &ldquo;grace period&rdquo;, &ldquo;Drive&rdquo;,
              or &ldquo;reports&rdquo;.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCategories.map((category) => {
              const Icon = HELP_ICON_MAP[category.icon];

              return (
                <div
                  key={category.id}
                  className={`text-left rounded-2xl bg-white p-6 sm:p-7 space-y-4 transition-all cursor-pointer shadow-[0_6px_24px_rgba(37,56,128,0.04)]`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${category.iconBgClass} ${category.iconColorClass}`}
                  >
                    <Icon className="w-4 h-4 stroke-2" />
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-sm sm:text-[15px] font-bold text-text-ink">
                      {category.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-text-sub">
                      {category.description}
                    </p>
                  </div>

                  <p className="text-xs font-medium text-[#2563eb] pt-1">
                    {category.articleCount} articles
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}