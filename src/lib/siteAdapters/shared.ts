import { isPlainObject } from "@/lib/deepMerge";

export type Content = Record<string, unknown>;

export const asStr = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;

export const asObj = (value: unknown): Content | undefined =>
  isPlainObject(value) ? (value as Content) : undefined;

export const asArr = (value: unknown): unknown[] | undefined =>
  Array.isArray(value) ? value : undefined;

export const asStringArray = (value: unknown): string[] | undefined => {
  const list = asArr(value);
  return list?.every((item) => typeof item === "string")
    ? (list as string[])
    : undefined;
};

export const clean = (value: Content): Content =>
  Object.fromEntries(
    Object.entries(value).filter(([, entry]) => entry !== undefined)
  );

export function mapRoute(value: unknown): string | undefined {
  const to = asStr(value);
  if (!to) return undefined;
  if (to.startsWith("mailto:") || to.startsWith("tel:")) {
    return "/security/contact";
  }
  const routes: Record<string, string> = {
    "/register": "/auth/register-company",
    "/contact": "/security/contact",
  };
  return routes[to] ?? to;
}

export function adaptCta(value: unknown): { label: string; to: string } | undefined {
  const cta = asObj(value);
  if (!cta) return undefined;
  return clean({
    label: asStr(cta.label),
    to: mapRoute(cta.to),
  }) as { label: string; to: string };
}
