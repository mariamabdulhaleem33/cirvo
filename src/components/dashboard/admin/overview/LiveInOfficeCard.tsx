import { Link } from "react-router-dom";
import { useSettings } from "@/context/useSettings";
import OverviewCardState from "@/components/dashboard/admin/overview/OverviewCardState";
import type { LiveOfficeMember } from "@/types/dashboard/admin/adminOverview";

interface LiveInOfficeCardProps {
  members: LiveOfficeMember[];
  isLoading?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
}

export default function LiveInOfficeCard({
  members,
  isLoading = false,
  errorMessage,
  onRetry,
}: LiveInOfficeCardProps) {
  const { t } = useSettings();

  return (
    <section className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 space-y-5 h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-text-ink">
          {t("Live in the office now", "المتواجدون في المكتب الآن")}
        </h2>
        <Link
          to="/admin/virtual-office"
          className="text-xs font-medium text-[#2563eb] dark:text-[#8b9aff] hover:underline"
        >
          {t("Enter office", "ادخل المكتب")}
        </Link>
      </div>

      <OverviewCardState
        isLoading={isLoading}
        errorMessage={errorMessage}
        onRetry={onRetry}
        isEmpty={members.length === 0}
        emptyMessage={t("No one is in the office right now.", "لا يوجد أحد في المكتب الآن.")}
      >
        <div className="space-y-4">
          {members.map((member) => {
            const statusText =
              member.statusText === "In a call"
                ? t("In a call", "في مكالمة")
                : member.statusText === "Away"
                  ? t("Away", "غير متاح")
                  : t("Available", "متاح");
            return (
              <div key={member.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    style={{ backgroundColor: member.avatarBg, color: member.avatarColor }}
                    className="w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center shrink-0"
                  >
                    {member.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-text-ink truncate">{member.name}</p>
                    <p className="text-xs text-text-sub truncate">
                      {member.room && member.room !== "—"
                        ? `${member.room} · ${statusText}`
                        : statusText}
                    </p>
                  </div>
                </div>
                <span
                  style={{ backgroundColor: member.statusDotColor }}
                  className="w-2 h-2 rounded-full shrink-0"
                  aria-label={statusText}
                />
              </div>
            );
          })}
        </div>
      </OverviewCardState>
    </section>
  );
}
