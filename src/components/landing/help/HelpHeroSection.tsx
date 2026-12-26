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
import { HELP_HERO_DATA } from "@/constants/landing/Help";
import { useSettings } from "@/context/SettingsContext";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";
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
  const hero = useSiteSection("help", "hero", HELP_HERO_DATA);
  const { t } = useSettings();

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return hero.categories;

    return hero.categories.filter(
      (cat) =>
        cat.title.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.keywords.some((kw) => kw.toLowerCase().includes(q))
    );
  }, [query, hero.categories]);

  return (
    <section className="w-full bg-hero-section pt-12 pb-14 sm:pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div className="flex flex-col items-center text-center space-y-4">
          <span className="inline-flex items-center rounded-full bg-[#dde2fc] dark:bg-[#4f56d3]/20 px-3.5 py-1 text-[11px] font-medium text-[#4f56d3] dark:text-[#a5a0ff]">
            {hero.pill}
          </span>

          <h1 className="max-w-3xl text-3xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.12] tracking-tight text-text-ink">
            {hero.title}
          </h1>

          <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-text-sub">
            {hero.subtitle}
          </p>

          <div className="w-full max-w-xl pt-2">
            <div className="relative">
              <Search className="w-4 h-4 text-text-sub pointer-events-none absolute start-4 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={hero.searchPlaceholder}
                aria-label={t("Search help guides", "ابحث في أدلة المساعدة")}
                className="w-full h-12 rounded-xl bg-white dark:bg-bg-secondary border border-[#dde3ef] dark:border-white/15 ps-11 pe-4 text-sm text-text-ink placeholder:text-text-sub shadow-[0_6px_24px_rgba(37,56,128,0.04)] dark:shadow-none focus:outline-none focus:border-[#4f46e5]"
              />
            </div>
          </div>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-text-ink">
              {t("No matching topics found", "لا توجد مواضيع مطابقة")}
            </p>
            <p className="text-xs text-text-sub">
              {t(
                "Try searching for “grace period”, “Drive”, or “reports”.",
                "جرب تبحث عن “فترة السماح” أو “Drive” أو “التقارير”."
              )}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredCategories.map((category) => {
              const Icon = HELP_ICON_MAP[category.icon];

              return (
                <div
                  key={category.id}
                  className="text-start rounded-2xl bg-white dark:bg-bg-secondary border border-transparent dark:border-white/10 p-6 sm:p-7 space-y-4 transition-all cursor-pointer shadow-[0_6px_24px_rgba(37,56,128,0.04)] dark:shadow-none"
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

                  <p className="text-xs font-medium text-[#2563eb] dark:text-[#8b9aff] pt-1">
                    {t(
                      `${category.articleCount} articles`,
                      `${category.articleCount} مقال`
                    )}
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
