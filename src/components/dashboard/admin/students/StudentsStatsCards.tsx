import { useSettings } from "@/context/SettingsContext";
interface StudentsStatsCardsProps {
  total: number;
  avgAttendance: number;
  belowMinimum: number;
  lateThisWeek: number;
}

export default function StudentsStatsCards({
  total,
  avgAttendance,
  belowMinimum,
  lateThisWeek,
}: StudentsStatsCardsProps) {
  const { t } = useSettings();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div className="rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-[linear-gradient(120deg,#0b1021_0%,#0c1f33_48%,#0b4a5e_100%)] p-5 space-y-2">
        <p className="text-xs font-medium text-text-ink-light">{t("Total students", "إجمالي الطلاب")}</p>
        <p className="text-3xl font-bold text-text-ink-light tabular-nums">{total}</p>
        <p className="text-xs text-text-ink-light">▲ 4 this month</p>
      </div>

      <div className="rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 space-y-2">
        <p className="text-xs font-medium text-text-sub">{t("Avg. attendance", "متوسط الحضور")}</p>
        <p className="text-3xl font-bold text-text-ink tabular-nums">
          {avgAttendance}%
        </p>
        <p className="text-xs font-medium text-[#059669]">{t("Minimum 80%", "الحد الأدنى 80%")}</p>
      </div>

      <div className="rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 space-y-2">
        <p className="text-xs font-medium text-text-sub">{t("Below minimum", "أقل من الحد الأدنى")}</p>
        <p className="text-3xl font-bold text-text-ink tabular-nums">
          {belowMinimum}
        </p>
        <p className="text-xs font-medium text-[#d97706]">{t("Need follow-up", "يحتاج متابعة")}</p>
      </div>

      <div className="rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 space-y-2">
        <p className="text-xs font-medium text-text-sub">{t("Late arrivals this week", "المتأخرون هذا الأسبوع")}</p>
        <p className="text-3xl font-bold text-text-ink tabular-nums">
          {lateThisWeek}
        </p>
        <p className="text-xs font-medium text-[#0d9488]">▼ 3 vs last week</p>
      </div>
    </div>
  );
}