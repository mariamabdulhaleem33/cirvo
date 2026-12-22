import type { SessionRangeTab, SessionRangeTabOption } from "@/types/dashboard/mentor/sessions";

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
  return (
    <div
      role="tablist"
      aria-label="Session range"
      className="inline-flex items-center rounded-xl border border-[#e5e7eb] bg-[#f8fafc] p-1 shrink-0"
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
                ? "bg-white text-text-ink shadow-xs"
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