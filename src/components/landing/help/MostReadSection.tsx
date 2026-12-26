import { useState } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { MOST_READ_HELP_DATA } from "@/constants/landing/Help";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";
import type { MostReadArticleItem } from "@/types/landing";

interface MostReadSectionProps {
  selectedCategoryId?: string | null;
}

export default function MostReadSection({
  selectedCategoryId = null,
}: MostReadSectionProps) {
  const [activeArticle, setActiveArticle] =
    useState<MostReadArticleItem | null>(null);
  const mostRead = useSiteSection("help", "mostRead", MOST_READ_HELP_DATA);

  const visibleArticles = selectedCategoryId
    ? mostRead.articles.filter(
        (article) => article.categoryId === selectedCategoryId
      )
    : mostRead.articles;

  const articlesToRender =
    visibleArticles.length > 0 ? visibleArticles : mostRead.articles;

  return (
    <section className="w-full bg-white dark:bg-bg-secondary py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <h2 className="text-center text-2xl sm:text-[2.1rem] font-bold tracking-tight text-text-ink">
          {mostRead.heading}
        </h2>

        <div className="space-y-4">
          {articlesToRender.map((article) => {
            const isOpen = activeArticle?.id === article.id;

            return (
              <div
                key={article.id}
                className="rounded-2xl bg-[#f1f2f5] dark:bg-bg-primary transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setActiveArticle(isOpen ? null : article)}
                  className="w-full px-4 sm:px-6 py-5 flex items-center justify-between gap-4 text-start cursor-pointer"
                >
                  <span className="flex items-center gap-3.5 min-w-0">
                    <BookOpen className="w-4 h-4 text-text-sub shrink-0 stroke-[1.75]" />
                    <span className="text-xs sm:text-sm font-medium text-text-ink truncate">
                      {article.title}
                    </span>
                  </span>

                  <ArrowRight
                    className={`w-4 h-4 text-text-ink shrink-0 transition-transform ${
                      isOpen ? "rotate-90" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-6 pb-5 pt-0 ps-12 sm:ps-13.5">
                    <p className="text-xs sm:text-[13px] leading-relaxed text-text-sub">
                      {article.summary}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-[#f1f2f5] dark:bg-bg-primary px-6 py-6 sm:px-8 sm:py-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="text-sm sm:text-base font-bold text-text-ink">
              {mostRead.supportBanner.title}
            </h3>
            <p className="text-xs sm:text-[13px] text-text-sub">
              {mostRead.supportBanner.description}
            </p>
          </div>

          <Link
            to={mostRead.supportBanner.ctaTo}
            className="inline-flex items-center justify-center rounded-xl bg-linear-to-r from-[#6a67f0] to-[#1e88e5] px-5 py-2.5 text-xs sm:text-sm font-medium text-white hover:opacity-95 transition-opacity shrink-0 self-start sm:self-center shadow-xs"
          >
            {mostRead.supportBanner.ctaLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
