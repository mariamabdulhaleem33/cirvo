
import Btn from "@/components/ui/Btn";
import type {
  AccessLinkRecord,
  AccessLinkStatus,
} from "@/types/dashboard/admin/accessLinks";
import { useSettings } from "@/context/SettingsContext";

interface AccessLinksTableProps {
  links: AccessLinkRecord[];
  onRevoke: (id: string) => void;
}

const STATUS_META: Record<
  AccessLinkStatus,
  { pill: string; dot: string; label: string }
> = {
  active: {
    pill: "bg-[#ecfdf5] text-[#059669]",
    dot: "bg-[#10b981]",
    label: "Active",
  },
  used: {
    pill: "bg-[#eff6ff] text-[#2563eb]",
    dot: "bg-[#3b82f6]",
    label: "Used",
  },
  expired: {
    pill: "bg-[#fff7ed] text-[#c2410c]",
    dot: "bg-[#ea580c]",
    label: "Expired",
  },
  revoked: {
    pill: "bg-[#fef2f2] text-[#dc2626]",
    dot: "bg-[#ef4444]",
    label: "Revoked",
  },
};

export default function AccessLinksTable({
  links,
  onRevoke,
}: AccessLinksTableProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-3 sm:p-4">
      <div className="overflow-x-auto">
        <table className="w-full min-w-195 border-collapse text-start">
          <thead>
            <tr className="bg-[#f8fafc] dark:bg-white/5 text-xs font-medium text-text-sub">
              <th className="py-3 px-4 rounded-s-xl">{t("Link", "الرابط")}</th>
              <th className="py-3 px-3">{t("Type", "النوع")}</th>
              <th className="py-3 px-3">{t("Destination", "الوجهة")}</th>
              <th className="py-3 px-3">{t("Expires", "الانتهاء")}</th>
              <th className="py-3 px-3">{t("Usage", "الاستخدام")}</th>
              <th className="py-3 px-3">{t("Status", "الحالة")}</th>
              <th className="py-3 px-4 rounded-e-xl text-end" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2f7] dark:divide-white/5">
            {links.map((item) => {
              const badge = STATUS_META[item.status];
              return (
                <tr key={item.id} className="hover:bg-[#fafcff] dark:hover:bg-white/5">
                  <td className="py-3.5 px-4 text-xs font-semibold text-text-ink whitespace-nowrap">
                    {item.label}
                  </td>
                  <td className="py-3.5 px-3 text-xs text-text-ink whitespace-nowrap">
                    {item.type}
                  </td>
                  <td className="py-3.5 px-3 text-xs text-text-sub whitespace-nowrap">
                    {item.destination}
                  </td>
                  <td className="py-3.5 px-3 text-xs text-text-sub whitespace-nowrap">
                    {item.expiresLabel}
                  </td>
                  <td className="py-3.5 px-3 text-xs text-text-sub tabular-nums whitespace-nowrap">
                    {item.usageLabel}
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
                    {item.status === "active" && (
                      <Btn
                        type="secondary"
                        LinkLabel={t("Revoke", "إلغاء")}
                        onClick={() => onRevoke(item.id)}
                        width="w-auto px-4"
                      />
                    )}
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