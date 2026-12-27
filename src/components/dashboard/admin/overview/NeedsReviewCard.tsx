import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, ClipboardCheck } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import OverviewCardState from "@/components/dashboard/admin/overview/OverviewCardState";
import type { ReviewItem } from "@/types/dashboard/admin/adminOverview";

interface NeedsReviewCardProps {
  items: ReviewItem[];
  isLoading?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  onReview: (item: ReviewItem) => void;
}

export default function NeedsReviewCard({
  items,
  isLoading = false,
  errorMessage,
  onRetry,
  onReview,
}: NeedsReviewCardProps) {
  const { t } = useSettings();
  const [showAll, setShowAll] = useState(false);
  const visibleItems = showAll ? items : items.slice(0, 4);

  return (
    <section className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 space-y-5 h-full">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-base font-bold text-text-ink">
            {t("Needs your review", "يحتاج مراجعتك")}
          </h2>
          {!isLoading && !errorMessage && (
            <span className="inline-flex min-w-6 h-6 items-center justify-center rounded-full bg-[#eef2ff] dark:bg-indigo-500/15 px-2 text-[11px] font-bold text-[#4f46e5] dark:text-[#a5b4fc] tabular-nums">
              {items.length}
            </span>
          )}
        </div>
        <Link
          to="/admin/attendance"
          className="text-xs font-medium text-[#2563eb] dark:text-[#8b9aff] hover:underline shrink-0"
        >
          {t("Attendance log", "سجل الحضور")}
        </Link>
      </div>

      <OverviewCardState
        isLoading={isLoading}
        errorMessage={errorMessage}
        onRetry={onRetry}
        isEmpty={items.length === 0}
        emptyMessage={t("No pending correction requests.", "لا توجد طلبات مراجعة معلّقة.")}
      >
        <div className="space-y-3">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-[#edf1f7] dark:border-white/10 bg-[#fbfcfe] dark:bg-white/[0.025] p-3.5"
            >
              <div className="flex items-start gap-3">
                <span
                  style={{ backgroundColor: item.avatarBg, color: item.avatarColor }}
                  className="w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                >
                  {item.initials}
                </span>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-text-ink truncate">{item.name}</p>
                      <p className="text-[11px] text-text-sub truncate">
                        {item.team}
                        {item.requesterRole ? ` · ${item.requesterRole}` : ""}
                      </p>
                    </div>
                    <span
                      style={{ backgroundColor: item.badgeBg, color: item.badgeColor }}
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium shrink-0"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {item.status === "pending" ? t("Pending", "معلّق") : item.badgeLabel}
                    </span>
                  </div>

                  <p className="text-xs text-text-ink leading-relaxed break-words">
                    {item.reason || item.note || t("No reason supplied.", "لا يوجد سبب مكتوب.")}
                  </p>

                  {(item.scheduleName || item.date) && (
                    <p className="inline-flex items-center gap-1.5 text-[11px] text-text-sub">
                      <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {[item.scheduleName, item.date, item.attendanceStatus].filter(Boolean).join(" · ")}
                      </span>
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => onReview(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#4f46e5] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#4338ca] cursor-pointer"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    {t("Review request", "مراجعة الطلب")}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {items.length > 4 && (
          <button
            type="button"
            onClick={() => setShowAll((current) => !current)}
            className="mt-3 w-full rounded-lg border border-[#e2e8f0] dark:border-white/10 py-2 text-xs font-medium text-text-sub hover:text-text-ink hover:bg-[#f8fafc] dark:hover:bg-white/5 cursor-pointer"
          >
            {showAll
              ? t("Show fewer", "عرض أقل")
              : t(`Show all ${items.length} requests`, `عرض كل الطلبات (${items.length})`)}
          </button>
        )}
      </OverviewCardState>
    </section>
  );
}
