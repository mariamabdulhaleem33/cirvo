import type { SiteLocale } from "@/types/site";

export function formatPlanPrice(
  amountMinor: number | null | undefined,
  currency: string,
  language: SiteLocale
): string {
  const major = (amountMinor ?? 0) / 100;
  const locale = language === "ar" ? "ar-EG" : "en-US";

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: major % 1 === 0 ? 0 : 2,
  }).format(major);
}

export function formatPlanLimit(
  limit: number | null | undefined,
  t: (en: string, ar: string) => string
): string | undefined {
  if (limit === null) return t("Unlimited", "غير محدود");
  if (limit === undefined) return undefined;
  return t(`Up to ${limit}`, `حتى ${limit}`);
}
