import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TESTIMONIALS_DATA } from "@/constants/landing/LandingHome";
import { useSettings } from "@/context/SettingsContext";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

const SHARED_STROKE_GRADIENT = "from-[#7b5dfa] via-[#3263f7] to-[#17a6e8]";

export default function TestimonialsSection() {
  const { t } = useSettings();

  const trackRef = useRef<HTMLDivElement>(null);
  const { isRtl } = useSettings();
  const testimonials = useSiteSection("home", "testimonialsData", TESTIMONIALS_DATA);
  const items = testimonials.items;
  const hasOverflow = items.length > 3;

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(hasOverflow);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const scrolled = Math.abs(el.scrollLeft);
    setCanScrollPrev(scrolled > 4);
    setCanScrollNext(scrolled + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener("resize", updateScrollState);
    return () => window.removeEventListener("resize", updateScrollState);
  }, [updateScrollState]);

  const handleScroll = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    const magnitude = el.clientWidth + 24;
    const step = isRtl ? -magnitude : magnitude;
    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  return (
    <section className="w-full bg-bg-primary py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-[2rem] leading-tight font-bold tracking-tight text-text-ink">
            {testimonials.title}
          </h2>
          <p className="text-xs sm:text-sm text-text-sub">
            {testimonials.subtitle}
          </p>
        </div>

        <div className="relative">
          {hasOverflow && (
            <>
              <button
                type="button"
                onClick={() => handleScroll("prev")}
                hidden={!canScrollPrev}
                aria-label={t("Scroll testimonials by 3 left", "مرر الآراء 3 لليسار")}
                className="absolute -start-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white dark:bg-bg-secondary border border-[#d6dae4] dark:border-white/15 shadow-sm hidden md:flex items-center justify-center text-text-ink disabled:opacity-35 disabled:cursor-not-allowed hover:border-[#6b68ed] transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleScroll("next")}
                hidden={!canScrollNext}
                aria-label={t("Scroll testimonials by 3 right", "مرر الآراء 3 لليمين")}
                className="absolute -end-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white dark:bg-bg-secondary border border-[#d6dae4] dark:border-white/15 shadow-sm hidden md:flex items-center justify-center text-text-ink disabled:opacity-35 disabled:cursor-not-allowed hover:border-[#6b68ed] transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          <div
            ref={trackRef}
            onScroll={updateScrollState}
            className={`items-stretch py-4 ${
              hasOverflow
                ? "flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-none [&::-webkit-scrollbar]:hidden"
                : "grid grid-cols-1 md:grid-cols-3 gap-6"
            }`}
          >
            {items.map((item, index) => {
              const isTopStroke = index % 2 === 1;
              const isGroupStart = index % 3 === 0;

              return (
                <div
                  key={item.id}
                  className={`relative ${
                    hasOverflow
                      ? `w-[85%] sm:w-[calc((100%-1.5rem)/2)] md:w-[calc((100%-3rem)/3)] shrink-0 ${
                          isGroupStart ? "snap-start" : ""
                        }`
                      : "w-full"
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none hidden md:block absolute -inset-x-0.75 rounded-2xl bg-linear-to-r ${SHARED_STROKE_GRADIENT} p-0.75 ${
                      isTopStroke
                        ? "-top-0.75 bottom-12"
                        : "-bottom-0.75 top-12"
                    }`}
                  >
                    <div className="w-full h-full rounded-[13px] bg-bg-primary" />
                  </div>

                  <article className="relative z-10 h-full rounded-2xl bg-white dark:bg-bg-secondary p-6 shadow-[0_6px_24px_rgba(15,23,42,0.04)] dark:shadow-none dark:border dark:border-white/10 flex flex-col justify-between min-h-52">
                    <div className="space-y-3">
                      <span
                        aria-hidden="true"
                        className="block text-xl leading-none font-black text-text-hint select-none"
                      >
                        ”
                      </span>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-text-ink">
                        {item.quote}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pt-6">
                      <span
                        className={`w-8 h-8 rounded-full ${item.avatarBg} text-white text-[11px] font-semibold flex items-center justify-center shrink-0`}
                      >
                        {item.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-text-ink truncate">
                          {item.author}
                        </p>
                        <p className="text-[11px] text-text-sub truncate">
                          {item.role}
                        </p>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
