import { asArr, asObj, asStr, clean } from "./shared";
import type { Content } from "./shared";

export function adaptPricing(content: Content): Content {
  const out: Content = {};

  const hero = asObj(content.hero);
  const period = asObj(content.period);

  if (hero || period) {
    out.overview = clean({
      heading: asStr(hero?.title),
      subheading: asStr(hero?.text),
      billingOptions: period
        ? [
            { id: "month", label: asStr(period.monthly) ?? "" },
            { id: "year", label: asStr(period.yearly) ?? "" },
          ]
        : undefined,
    });
  }

  const compare = asObj(content.compare);
  if (compare) {
    const yes = asStr(compare.yes) ?? "Included";
    const no = asStr(compare.no) ?? "Not listed";
    const cell = (value: unknown): string => {
      const text = asStr(value);
      if (text === "yes") return yes;
      if (text === "no") return no;
      return text ?? "";
    };

    out.comparePlans = clean({
      heading: asStr(compare.title),
      subheading: asStr(compare.text),
      firstColumnTitle: asStr(compare.features_label),
      firstColumnSubtitle: asStr(compare.period_label),
      footnote: asStr(compare.note),
      groups: asArr(compare.groups)?.map((group, groupIndex) => {
        const block = asObj(group) ?? {};
        return {
          id: `group-${groupIndex}`,
          title: asStr(block.title) ?? "",
          rows: asArr(block.rows)?.map((row, rowIndex) => {
            const line = asObj(row) ?? {};
            const values = asArr(line.values) ?? [];
            return {
              id: `group-${groupIndex}-row-${rowIndex}`,
              label: asStr(line.label) ?? "",
              starter: cell(values[0]),
              academy: cell(values[1]),
              institution: cell(values[2]),
            };
          }),
        };
      }),
    });
  }

  return out;
}
