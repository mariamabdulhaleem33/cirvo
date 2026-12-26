import { Fragment } from "react";
import { COMPARE_PLANS_DATA } from "@/constants/landing/Pricing";
import { useSettings } from "@/context/SettingsContext";
import { usePlansQuery, useSiteSection } from "@/hooks/queries/useSiteQueries";
import { formatPlanLimit, formatPlanPrice } from "@/lib/plans";
import type { BillingCycle, ComparisonCellValue } from "@/types/landing";

const INCLUDED_VALUES = new Set(["Included", "مشمول"]);
const NOT_LISTED_VALUES = new Set(["Not listed", "غير مذكور"]);

/** Table columns map 1:1 to the plan keys the API returns. */
type PlanColumnId = "starter" | "academy" | "institution";

/** Rows whose values come from each plan's `limits` in the API. */
const LIMIT_KIND_BY_ROW: Record<string, "seats" | "workspaces" | "rooms"> = {
  members: "seats",
  workspaces: "workspaces",
  rooms: "rooms",
};

const renderCellValue = (
  value: ComparisonCellValue,
  isHighlightedCol: boolean
) => {
  if (INCLUDED_VALUES.has(value)) {
    return (
      <span className="text-xs font-semibold text-[#4f46e5] dark:text-[#8b9aff]">
        {value}
      </span>
    );
  }

  if (NOT_LISTED_VALUES.has(value)) {
    return (
      <span
        className={`text-xs ${
          isHighlightedCol ? "text-slate-500" : "text-slate-400"
        }`}
      >
        {value}
      </span>
    );
  }

  return <span className="text-xs font-medium text-text-ink">{value}</span>;
};

interface ComparePlansSectionProps {
  billingCycle: BillingCycle;
}

export default function ComparePlansSection({
  billingCycle,
}: ComparePlansSectionProps) {
  const { t, language } = useSettings();
  const isYearly = billingCycle === "year";
  const compareData = useSiteSection(
    "pricing",
    "comparePlans",
    COMPARE_PLANS_DATA
  );
  const plansQuery = usePlansQuery(language);

  const currency = plansQuery.data?.meta?.currency ?? "USD";
  const plansByKey = new Map(
    (plansQuery.data?.data ?? []).map((plan) => [plan.key, plan])
  );

  const periodLabel = isYearly
    ? t("/ seat / year", "/ مقعد / سنة")
    : t("/ seat / month", "/ مقعد / شهر");

  /** Column headers follow the live plan data (name, badge, price). */
  const columns = compareData.columns.map((column) => {
    const plan = plansByKey.get(column.id);
    if (!plan) return column;

    const price = formatPlanPrice(
      isYearly ? plan.price_per_seat?.year : plan.price_per_seat?.month,
      currency,
      language
    );

    return {
      ...column,
      name: plan.name ?? column.name,
      badge: plan.badge || column.badge,
      priceLabel: `${price} ${periodLabel}`,
      highlighted: column.highlighted || Boolean(plan.badge),
    };
  });

  /** Limits (seats / workspaces / rooms) override the marketing copy. */
  const limitValue = (planId: PlanColumnId, rowId: string): string | undefined => {
    const kind = LIMIT_KIND_BY_ROW[rowId];
    if (!kind) return undefined;

    const limit = plansByKey.get(planId)?.limits?.[kind];
    if (kind === "seats") return formatPlanLimit(limit, t);
    if (limit === null) return t("Unlimited", "غير محدود");
    return limit === undefined ? undefined : String(limit);
  };

  const cellValue = (
    planId: PlanColumnId,
    rowId: string,
    fallback: ComparisonCellValue
  ): ComparisonCellValue => limitValue(planId, rowId) ?? fallback;

  // The backend copy describes monthly billing; swap the billing sentence
  // when the yearly toggle is active so the table never contradicts itself.
  const subheading = isYearly
    ? t(
        "Compare limits and included features. Prices shown are for yearly billing.",
        "قارن الحدود والمميزات المشمولة. الأسعار المعروضة للفوترة السنوية."
      )
    : compareData.subheading;

  const firstColumnSubtitle = isYearly
    ? t("Yearly billing", "فوترة سنوية")
    : compareData.firstColumnSubtitle;

  return (
    <section className="w-full bg-white dark:bg-bg-secondary py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div className="text-center space-y-2.5">
          <h2 className="text-2xl sm:text-[2.1rem] font-bold tracking-tight text-text-ink">
            {compareData.heading}
          </h2>
          <p className="text-xs sm:text-sm text-text-sub">
            {subheading}
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#e5e7eb] dark:border-white/10 shadow-[0_6px_24px_rgba(15,23,42,0.04)] dark:shadow-none">
          <table className="w-full min-w-170 border-collapse text-start">
            <thead>
              <tr className="border-b border-[#e5e7eb] dark:border-white/10">
                <th className="w-[34%] bg-white dark:bg-bg-secondary px-4 sm:px-6 py-5 align-bottom">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-text-ink">
                      {compareData.firstColumnTitle}
                    </p>
                    <p className="text-[11px] font-normal text-text-sub">
                      {firstColumnSubtitle}
                    </p>
                  </div>
                </th>

                {columns.map((col) => (
                  <th
                    key={col.id}
                    className={`w-[22%] px-4 py-4 text-center align-middle ${
                      col.highlighted
                        ? "bg-[#060d24] text-white"
                        : "bg-white dark:bg-bg-secondary text-text-ink"
                    }`}
                  >
                    <div className="flex flex-col items-center justify-center space-y-1">
                      {col.badge && (
                        <span className="text-[10px] font-medium text-white/75 leading-none">
                          {col.badge}
                        </span>
                      )}
                      <span className="text-sm font-bold leading-snug">
                        {col.name}
                      </span>
                      <span
                        className={`text-[11px] font-normal ${
                          col.highlighted ? "text-white/65" : "text-text-sub"
                        }`}
                      >
                        {col.priceLabel}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {compareData.groups.map((group) => (
                <Fragment key={group.id}>
                  <tr className="bg-bg-primary border-b border-[#e5e7eb] dark:border-white/10">
                    <td
                      colSpan={4}
                      className="px-4 sm:px-6 py-2.5 text-[11px] font-semibold text-text-ink"
                    >
                      {group.title}
                    </td>
                  </tr>

                  {group.rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-[#edf0f5] dark:border-white/5 last:border-b-0"
                    >
                      <td className="bg-white dark:bg-bg-secondary px-4 sm:px-6 py-3.5 text-xs font-medium text-text-ink">
                        {row.label}
                      </td>
                      <td className="bg-white dark:bg-bg-secondary px-4 py-3.5 text-center">
                        {renderCellValue(
                          cellValue("starter", row.id, row.starter),
                          false
                        )}
                      </td>
                      <td className="bg-bg-primary px-4 py-3.5 text-center">
                        {renderCellValue(
                          cellValue("academy", row.id, row.academy),
                          true
                        )}
                      </td>
                      <td className="bg-white dark:bg-bg-secondary px-4 py-3.5 text-center">
                        {renderCellValue(
                          cellValue("institution", row.id, row.institution),
                          false
                        )}
                      </td>
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-text-sub">{compareData.footnote}</p>
      </div>
    </section>
  );
}
