import { Globe, KeyRound, Link2, Lock } from "lucide-react";
import { SIX_PARTS_DATA } from "@/constants/landing/Features";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";
import type { AccessMiniRow } from "@/types/landing";

const ACCESS_ICON_MAP: Record<AccessMiniRow["icon"], typeof Lock> = {
  lock: Lock,
  globe: Globe,
  key: KeyRound,
};

export default function AccessLinksCard() {
  const { accessLinks } = useSiteSection("features", "sixParts", SIX_PARTS_DATA);

  return (
    <div className="rounded-2xl border border-[#e6e8f0] dark:border-white/10 bg-bg-secondary p-5 flex flex-col justify-between space-y-4 shadow-2xs">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-bg-primary text-text-hint flex items-center justify-center">
            <Link2 className="w-3.5 h-3.5" />
          </span>
          <h3 className="text-sm font-bold text-text-ink">
            {accessLinks.title}
          </h3>
        </div>
        <p className="text-[11px] text-text-sub">{accessLinks.subtitle}</p>
      </div>

      <div className="space-y-2">
        {accessLinks.items.map((item) => {
          const RowIcon = ACCESS_ICON_MAP[item.icon];

          return (
            <div
              key={item.id}
              className="rounded-lg bg-[#f8fafc] dark:bg-white/5 border border-[#e5e7eb] dark:border-white/10 px-3 py-1.5 flex items-center justify-between gap-2 text-[11px]"
            >
              <div className="flex items-center gap-2 min-w-0">
                <RowIcon className="w-3.5 h-3.5 text-[#4356d6] dark:text-[#8b9aff] shrink-0" />
                <span className="font-medium text-text-ink truncate">
                  {item.title}
                </span>
              </div>
              <span className="text-[10px] text-text-sub shrink-0">
                {item.meta}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
