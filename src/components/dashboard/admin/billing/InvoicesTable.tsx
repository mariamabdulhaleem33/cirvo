import Btn from "@/components/ui/Btn";
import type { InvoiceRecord, InvoiceStatus } from "@/types/dashboard/admin/billing";
import { useSettings } from "@/context/SettingsContext";

interface InvoicesTableProps {
  invoices: InvoiceRecord[];
  onDownloadPdf: (invoice: InvoiceRecord) => void;
}

const STATUS_META: Record<
  InvoiceStatus,
  { pill: string; dot: string; label: string }
> = {
  trial: {
    pill: "bg-[#eff6ff] text-[#2563eb]",
    dot: "bg-[#3b82f6]",
    label: "Trial",
  },
  open: {
    pill: "bg-[#fff7ed] text-[#d97706]",
    dot: "bg-[#f59e0b]",
    label: "Open",
  },
  paid: {
    pill: "bg-[#ecfdf5] text-[#059669]",
    dot: "bg-[#10b981]",
    label: "Paid",
  },
};

export default function InvoicesTable({
  invoices,
  onDownloadPdf,
}: InvoicesTableProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 sm:p-6 space-y-4">
      <h2 className="text-sm font-bold text-text-ink">{t("Invoices", "الفواتير")}</h2>

      <div className="overflow-x-auto">
        <table className="w-full min-w-160 border-collapse text-start">
          <thead>
            <tr className="bg-[#f8fafc] dark:bg-white/5 text-xs font-medium text-text-sub">
              <th className="py-3 px-4 rounded-s-xl">{t("Month", "الشهر")}</th>
              <th className="py-3 px-3">{t("Plan", "الخطة")}</th>
              <th className="py-3 px-3">{t("Amount", "المبلغ")}</th>
              <th className="py-3 px-3">{t("Status", "الحالة")}</th>
              <th className="py-3 px-4 rounded-e-xl text-end" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2f7] dark:divide-white/5">
            {invoices.map((invoice) => {
              const badge = STATUS_META[invoice.status];
              return (
                <tr key={invoice.id} className="hover:bg-[#fafcff] dark:hover:bg-white/5">
                  <td className="py-3.5 px-4 text-xs font-medium text-text-ink whitespace-nowrap">
                    {invoice.month}
                  </td>
                  <td className="py-3.5 px-3 text-xs text-text-ink whitespace-nowrap">
                    {invoice.planTransition}
                  </td>
                  <td className="py-3.5 px-3 text-xs font-medium text-text-ink tabular-nums whitespace-nowrap">
                    {invoice.amount}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${badge.pill}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                      {badge.label}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-end whitespace-nowrap">
                    <Btn
                      type="secondary"
                      LinkLabel="PDF"
                      LinkTo={invoice.pdfUrl || "#"}
                      onClick={() => onDownloadPdf(invoice)}
                      width="w-auto px-4"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}