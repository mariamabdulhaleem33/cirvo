import type { KpiCardItem, KpiTone } from "@/types/dashboard/home";

const TONE_CLASSES: Record<KpiTone, string> = {
  default: "text-text-sub",
  success: "text-emerald-600",
  warning: "text-amber-600",
  danger: "text-rose-600",
  muted: "text-text-sub/80",
};

export function KpiCard({
  label,
  value,
  caption,
  tone = "default",
  featured = false,
}: Omit<KpiCardItem, "id">) {
  if (featured) {
    return (
      <div className="rounded-2xl bg-linear-to-br from-[#1d4ed8] to-[#0f172a] p-5 text-white flex flex-col justify-between gap-4 min-w-0">
        <span className="text-xs font-medium text-white/85">{label}</span>
        <div className="space-y-1">
          <p className="text-2xl sm:text-3xl font-bold tracking-tight">
            {value}
          </p>
          <p className="text-xs text-white/80">{caption}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#e5e7eb] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 flex flex-col justify-between gap-4 min-w-0">
      <span className="text-xs font-medium text-text-sub">{label}</span>
      <div className="space-y-1">
        <p className="text-2xl sm:text-3xl font-bold tracking-tight text-text-ink">
          {value}
        </p>
        <p className={`text-xs ${TONE_CLASSES[tone]}`}>{caption}</p>
      </div>
    </div>
  );
}
