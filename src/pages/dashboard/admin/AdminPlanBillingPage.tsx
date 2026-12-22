import CurrentPlanCard from "@/components/dashboard/admin/billing/CurrentPlanCard";
import InvoicesTable from "@/components/dashboard/admin/billing/InvoicesTable";
import UsageThisMonthCard from "@/components/dashboard/admin/billing/UsageThisMonthCard";
import {
  INITIAL_INVOICES,
  USAGE_METRICS,
} from "@/constants/dashboard/admin/billingData";
import { useSettings } from "@/context/SettingsContext";

export default function AdminPlanBillingPage() {
  const { t } = useSettings();
  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
          {t("Plan & billing", "الخطة والفوترة")}
        </h1>
        <p className="text-sm text-text-sub">
          {t("You’re on the Academy trial.", "أنت على النسخة التجريبية من خطة الأكاديمية.")}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-5 *:min-w-0">
        <UsageThisMonthCard metrics={USAGE_METRICS} />

        <CurrentPlanCard
          onAddPaymentMethod={() => console.info("Open payment method modal")}
          onComparePlans={() => console.info("Navigate to compare plans")}
        />
      </div>

      <div className="min-w-0 overflow-x-auto">
        <InvoicesTable
          invoices={INITIAL_INVOICES}
          onDownloadPdf={(inv) => console.info("Download invoice PDF:", inv.id)}
        />
      </div>
    </section>
  );
}