import {
  COMPARE_PLANS_DATA,
} from "@/constants/landing/Pricing";
import type { ComparisonCellValue } from "@/types/landing";

const renderCellValue = (value: ComparisonCellValue, isHighlightedCol: boolean) => {
  if (value === "Included") {
    return (
      <span className="text-xs font-semibold text-[#4f46e5]">Included</span>
    );
  }

  if (value === "Not listed") {
    return (
      <span
        className={`text-xs ${
          isHighlightedCol ? "text-slate-500" : "text-slate-400"
        }`}
      >
        Not listed
      </span>
    );
  }

  return (
    <span
      className={`text-xs font-medium ${
        isHighlightedCol ? "text-text-ink" : "text-text-ink"
      }`}
    >
      {value}
    </span>
  );
};

export default function ComparePlansSection() {
  return (
    <section className="w-full bg-white py-20">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 space-y-10">
        <div className="text-center space-y-2.5">
          <h2 className="text-2xl sm:text-[2.1rem] font-bold tracking-tight text-text-ink">
            {COMPARE_PLANS_DATA.heading}
          </h2>
          <p className="text-xs sm:text-sm text-text-sub">
            {COMPARE_PLANS_DATA.subheading}
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#e5e7eb] shadow-[0_6px_24px_rgba(15,23,42,0.04)]">
          <table className="w-full min-w-170 border-collapse text-left">
            <thead>
              <tr className="border-b border-[#e5e7eb]">
                <th className="w-[34%] bg-white px-6 py-5 align-bottom">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-text-ink">
                      {COMPARE_PLANS_DATA.firstColumnTitle}
                    </p>
                    <p className="text-[11px] font-normal text-text-sub">
                      {COMPARE_PLANS_DATA.firstColumnSubtitle}
                    </p>
                  </div>
                </th>

                {COMPARE_PLANS_DATA.columns.map((col) => (
                  <th
                    key={col.id}
                    className={`w-[22%] px-4 py-4 text-center align-middle ${
                      col.highlighted
                        ? "bg-[#060d24] text-white"
                        : "bg-white text-text-ink"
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
              {COMPARE_PLANS_DATA.groups.map((group) => (
                <>
                  <tr
                    key={`${group.id}-header`}
                    className="bg-bg-primary border-b border-[#e5e7eb]"
                  >
                    <td
                      colSpan={4}
                      className="px-6 py-2.5 text-[11px] font-semibold text-text-ink"
                    >
                      {group.title}
                    </td>
                  </tr>

                  {group.rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-[#edf0f5] last:border-b-0"
                    >
                      <td className="bg-white px-6 py-3.5 text-xs font-medium text-text-ink">
                        {row.label}
                      </td>
                      <td className="bg-white px-4 py-3.5 text-center">
                        {renderCellValue(row.starter, false)}
                      </td>
                      <td className="bg-bg-primary px-4 py-3.5 text-center">
                        {renderCellValue(row.academy, true)}
                      </td>
                      <td className="bg-white px-4 py-3.5 text-center">
                        {renderCellValue(row.institution, false)}
                      </td>
                    </tr>
                  ))}
                </>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footnote */}
        <p className="text-[11px] text-text-sub">
          {COMPARE_PLANS_DATA.footnote}
        </p>
      </div>
    </section>
  );
}