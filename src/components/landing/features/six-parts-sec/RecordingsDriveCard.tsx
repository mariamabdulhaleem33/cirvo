import { HardDrive } from "lucide-react";
import { SIX_PARTS_DATA } from "@/constants/landing/Features";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

export default function RecordingsDriveCard() {
  const { recordings } = useSiteSection("features", "sixParts", SIX_PARTS_DATA);

  return (
    <div className="rounded-2xl border border-[#e6e8f0] dark:border-white/10 bg-bg-secondary p-5 flex flex-col justify-start space-y-6 shadow-2xs">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-bg-primary text-[#16a34a] flex items-center justify-center">
            <HardDrive className="w-3.5 h-3.5" />
          </span>
          <h3 className="text-sm font-bold text-text-ink">{recordings.title}</h3>
        </div>
        <p className="text-[11px] text-text-sub">{recordings.subtitle}</p>
      </div>

      <div className="space-y-3 ">
        {recordings.items.map((item) => (
          <div key={item.id} className="space-y-6">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-medium text-text-ink truncate">
                {item.title}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-medium shrink-0 ${
                  item.statusType === "uploaded"
                    ? "bg-[#e7f7ef] dark:bg-[#178754]/20 text-[#178754] dark:text-[#4ade80]"
                    : "bg-[#ebf0ff] dark:bg-[#2563eb]/20 text-[#2563eb] dark:text-[#8b9aff]"
                }`}
              >
                • {item.status}
              </span>
            </div>

            {typeof item.progress === "number" && (
              <div className="w-full h-1.5 rounded-full bg-[#e2e8f0] dark:bg-white/10 overflow-hidden">
                <div
                  style={{ width: `${item.progress}%` }}
                  className="h-full rounded-full bg-linear-to-r from-[#6b68ed] to-[#2563eb]"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
