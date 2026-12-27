import { asArr, asObj, asStr, asStringArray, clean, mapRoute } from "./shared";
import type { Content } from "./shared";

export function adaptSecurity(content: Content): Content {
  const out: Content = {};

  const hero = asObj(content.hero);
  if (hero) {
    out.hero = clean({
      pill: asStr(hero.badge),
      title: asStr(hero.title),
      subtitle: asStr(hero.text),
      features: asArr(content.pillars)?.map((item, index) => {
        const pillar = asObj(item) ?? {};
        return {
          id: `pillar-${index}`,
          title: asStr(pillar.title) ?? "",
          description: asStr(pillar.text) ?? "",
        };
      }),
    });
  }

  const protect = asObj(content.protect);
  const report = asObj(content.report);
  if (protect || report) {
    out.howWeProtect = clean({
      heading: asStr(protect?.title),
      columns: asArr(protect?.columns)?.map((column, index) => ({
        id: `protect-${index}`,
        items: asStringArray(column) ?? [],
      })),
      vulnerabilityBanner: report
        ? clean({
            title: asStr(report.title),
            description: asStr(report.text),
            ctaLabel: asStr(asObj(report.button)?.label),
            ctaHref: mapRoute(asObj(report.button)?.to),
          })
        : undefined,
    });
  }

  return out;
}
