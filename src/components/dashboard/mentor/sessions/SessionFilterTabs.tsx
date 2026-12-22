import type { SessionRangeTab, SessionRangeTabOption } from "@/types/dashboard/mentor/sessions";
import { useSettings } from "@/context/SettingsContext";

interface SessionFilterTabsProps {
  tabs: SessionRangeTabOption[];
  value: SessionRangeTab;
  onChange: (tab: SessionRangeTab) => void;
}

export function SessionFilterTabs({
  tabs,
  value,
  onChange,
}: SessionFilterTabsProps) {
  const { t } = useSettings();

  return (
    <div
      role="tablist"
      aria-label={t("Session range", "نطاق الجلسة")}
      className="inline-flex items-center rounded-xl border border-[#e5e7eb] dark:border-white/10 bg-[#f8fafc] dark:bg-white/5 p-1 shrink-0"
    >
      {tabs.map((tab) => {
        const active = tab.key === value;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.key)}
            className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              active
                ? "bg-white dark:bg-bg-secondary text-text-ink shadow-xs"
                : "text-text-sub hover:text-text-ink"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}