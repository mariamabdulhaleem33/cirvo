import { useState } from "react";
import EmailScheduleModal from "@/components/dashboard/admin/reports/EmailScheduleModal";
import PunctualityTrendChart from "@/components/dashboard/admin/reports/PunctualityTrendChart";
import ReportsByMemberTable from "@/components/dashboard/admin/reports/ReportsByMemberTable";
import ReportsHoursChart from "@/components/dashboard/admin/reports/ReportsHoursChart";
import { REPORTS_DATA_BY_PERIOD } from "@/constants/dashboard/admin/reportsData";
import type { ReportPeriod } from "@/types/dashboard/admin/reports";
import { useSettings } from "@/context/SettingsContext";

const PERIOD_TABS: { key: ReportPeriod; label: string }[] = [
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
];

export default function AdminReportsPage() {
  const { t } = useSettings();
  const [period, setPeriod] = useState<ReportPeriod>("monthly");
  const [emailModalOpen, setEmailModalOpen] = useState(false);

  const currentData = REPORTS_DATA_BY_PERIOD[period];

  const handleScheduleEmail = (payload: {
    frequency: string;
    recipients: string;
  }) => {
    console.info("Scheduled report:", payload);
  };

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
          {t("Reports", "التقارير")}        </h1>
        <p className="text-sm text-text-sub">
          {t("Scheduled vs attended, punctuality and connected time.", "المجدول مقابل الحضور الفعلي، الالتزام بالمواعيد ووقت الاتصال.")}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex w-full sm:w-auto rounded-xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-1 gap-1">
          {PERIOD_TABS.map((tab) => {
            const active = period === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setPeriod(tab.key)}
                className={`flex-1 sm:flex-none h-8 px-4 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#eef0ff] dark:bg-[#4f46e5]/20 text-[#4f46e5] dark:text-[#8b9aff] border border-[#c7d2fe]"
                    : "text-text-sub hover:text-text-ink"
                }`}
              >
                {tab.key === "daily"
                  ? t("Daily", "يومي")
                  : tab.key === "weekly"
                    ? t("Weekly", "أسبوعي")
                    : t("Monthly", "شهري")}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setEmailModalOpen(true)}
          className="w-full sm:w-auto h-10 px-5 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 transition-opacity cursor-pointer"
        >{t("Email schedule", "جدولة البريد")}</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 *:min-w-0">
        <ReportsHoursChart data={currentData.hoursData} />
        <PunctualityTrendChart data={currentData.punctualityTrend} />
      </div>

      <div className="min-w-0 overflow-x-auto">
        <ReportsByMemberTable rows={currentData.members} />
  
        <EmailScheduleModal
          open={emailModalOpen}
          onClose={() => setEmailModalOpen(false)}
          onSchedule={handleScheduleEmail}
        />
      </div>
    </section>
  );
}