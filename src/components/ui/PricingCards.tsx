import { useMemo } from "react";
import { PRICING_PLANS } from "@/constants/landing/LandingHome";
import { useLocalized, useSettings } from "@/context/SettingsContext";
import { usePlansQuery } from "@/hooks/queries/useSiteQueries";
import { formatPlanPrice } from "@/lib/plans";
import type { PricingPlanItem } from "@/types/landing";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";

interface PricingCardsProp {
  id: "year" | "month";
}

/** The API returns backend routes; map them to this SPA's actual routes. */
const CTA_ROUTE_MAP: Record<string, string> = {
  "/register": "/auth/register-company",
  "/contact": "/help",
};

export default function PricingCards({ id }: PricingCardsProp) {
  const { t, language } = useSettings();
  const fallbackPlans = useLocalized(PRICING_PLANS);
  const plansQuery = usePlansQuery(language);

  const plans = useMemo<PricingPlanItem[]>(() => {
    const apiPlans = plansQuery.data?.data;
    if (!apiPlans?.length) return fallbackPlans;

    const currency = plansQuery.data?.meta?.currency ?? "USD";

    const locale = language === "ar" ? "ar-EG" : "en-US";
    const formatPrice = (minor?: number) => {
      const major = (minor ?? 0) / 100;
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: major % 1 === 0 ? 0 : 2,
      }).format(major);
    };
    const period =
      id === "year"
        ? t("/ seat / year", "/ مقعد / سنة")
        : t("/ seat / month", "/ مقعد / شهر");

    return apiPlans.map((plan) => ({
      id: plan.key,
      name: plan.name ?? plan.key,
      subtitle: plan.blurb ?? "",
      badge: plan.badge || undefined,
      pricePerMon: formatPrice(plan.price_per_seat?.month),
      pricePerYear: formatPrice(plan.price_per_seat?.year),
      period,
      features: plan.highlights ?? [],
      ctaLabel: plan.cta?.label ?? t("Get started", "ابدأ الآن"),
      ctaTo: CTA_ROUTE_MAP[plan.cta?.to ?? ""] ?? plan.cta?.to ?? "/auth/register-company",
      highlighted: Boolean(plan.badge),
    }));
  }, [plansQuery.data, fallbackPlans, language, id, t]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
      {plans.map((plan) => {
        const isHighlighted = Boolean(plan.highlighted);

        return (
          <div
            key={plan.id}
            className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-shadow ${
              isHighlighted
                ? "bg-card text-white shadow-[0_20px_45px_rgba(5,9,29,0.25)]"
                : "bg-white dark:bg-bg-secondary text-text-ink border border-[#e3e7f0] dark:border-white/10"
            }`}
          >
            <div className="space-y-5">
              <div className="space-y-1.5">
                {plan.badge && (
                  <span className="inline-block rounded-full bg-[#4b3fe0] px-3 py-1 text-[11px] font-semibold text-white mb-1">
                    {plan.badge}
                  </span>
                )}

                <h3
                  className={`text-sm font-semibold ${
                    isHighlighted ? "text-white" : "text-text-ink"
                  }`}
                >
                  {plan.name}
                </h3>

                <p
                  className={`text-xs leading-relaxed ${
                    isHighlighted ? "text-white/70" : "text-text-sub"
                  }`}
                >
                  {plan.subtitle}
                </p>
              </div>

              <div className="flex items-baseline gap-1.5 pt-1">
                <span
                  className={`text-4xl font-bold tracking-tight ${
                    isHighlighted ? "text-white" : "text-text-ink"
                  }`}
                >
                  {id === "year" ? plan.pricePerYear : plan.pricePerMon}
                </span>
                <span
                  className={`text-xs ${
                    isHighlighted ? "text-white/65" : "text-text-sub"
                  }`}
                >
                  {plan.period}
                </span>
              </div>

              <ul className="space-y-3 pt-1">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-xs leading-relaxed"
                  >
                    <Check
                      className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                        isHighlighted ? "text-text-ink-light" : "text-text-hint"
                      }`}
                    />
                    <span
                      className={
                        isHighlighted ? "text-text-ink-light" : "text-text-ink"
                      }
                    >
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to={plan.ctaTo}
              className={`mt-8 w-full h-10 rounded-lg text-xs font-medium flex items-center justify-center transition-all ${
                isHighlighted
                  ? "bg-linear-to-r from-[#5b4df5] via-[#3b72f6] to-[#2684ff] text-white hover:opacity-95"
                  : "bg-white dark:bg-white/5 text-text-ink border border-[#d6dae4] dark:border-white/15 hover:border-[#b7becf] hover:bg-[#f9fafc] dark:hover:bg-white/10"
              }`}
            >
              {plan.ctaLabel}
            </Link>
          </div>
        );
      })}
    </div>
  );
}
