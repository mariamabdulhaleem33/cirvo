import { Link } from "react-router-dom";
import { useSettings } from "@/context/SettingsContext";
import type { ReviewItem } from "@/types/dashboard/admin/adminOverview";

interface NeedsReviewCardProps {
  items: ReviewItem[];
}

export default function NeedsReviewCard({ items }: NeedsReviewCardProps) {
  const { t } = useSettings();

  return (
    <section className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 space-y-5 h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-text-ink">
          {t("Needs your review", "يحتاج مراجعتك")}
        </h2>
        <Link
          to="/admin/attendance"
          className="text-xs font-medium text-[#2563eb] dark:text-[#8b9aff] hover:underline"
        >
          {t("Open all", "فتح الكل")}
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-text-sub py-6 text-center">
          {t("No pending review requests.", "لا توجد طلبات قيد المراجعة.")}
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="flex items-start gap-3">
              <span
                style={{
                  backgroundColor: item.avatarBg,
                  color: item.avatarColor,
                }}
                className="w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
              >
                {item.initials}
              </span>

              <div className="min-w-0 space-y-1">
                <span
                  style={{
                    backgroundColor: item.badgeBg,
                    color: item.badgeColor,
                  }}
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  {item.badgeLabel}
                </span>
                <p className="text-sm font-bold text-text-ink truncate">
                  {item.name}
                </p>
                <p className="text-xs text-text-sub leading-relaxed">
                  {item.note || item.reason || item.date || "—"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}