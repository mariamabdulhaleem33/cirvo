import { useSettings } from "@/context/SettingsContext";
interface AccessLinksStatsCardsProps {
  activeCount: number;
  guestsThisMonth: number;
  revokedCount: number;
}

export default function AccessLinksStatsCards({
  activeCount,
  guestsThisMonth,
  revokedCount,
}: AccessLinksStatsCardsProps) {
  const { t } = useSettings();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 space-y-2">
        <p className="text-xs font-medium text-text-sub">{t("Active links", "الروابط النشطة")}</p>
        <p className="text-3xl font-bold text-text-ink tabular-nums">
          {activeCount}
        </p>
      </div>

      <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 space-y-2">
        <p className="text-xs font-medium text-text-sub">{t("Guests this month", "ضيوف هذا الشهر")}</p>
        <p className="text-3xl font-bold text-text-ink tabular-nums">
          {guestsThisMonth}
        </p>
      </div>

      <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 space-y-2">
        <p className="text-xs font-medium text-text-sub">{t("Revoked links", "الروابط الملغاة")}</p>
        <p className="text-3xl font-bold text-text-ink tabular-nums">
          {revokedCount}
        </p>
      </div>
    </div>
  );
}