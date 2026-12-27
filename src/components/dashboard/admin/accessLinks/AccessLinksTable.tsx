import Btn from "@/components/ui/Btn";
import type {
  AccessLinkRecord,
  AccessLinkStatus,
  AccessLinkType,
} from "@/types/dashboard/admin/accessLinks";
import { useSettings } from "@/context/useSettings";

interface AccessLinksTableProps {
  links: AccessLinkRecord[];
  onRevoke: (id: string) => void;
}

const STATUS_META: Record<
  AccessLinkStatus,
  { pill: string; dot: string; en: string; ar: string }
> = {
  active: {
    pill: "bg-[#ecfdf5] text-[#047857]",
    dot: "bg-[#10b981]",
    en: "Active",
    ar: "ساري",
  },
  used: {
    pill: "bg-[#eff6ff] text-[#2563eb]",
    dot: "bg-[#3b82f6]",
    en: "Used",
    ar: "مستخدم",
  },
  expired: {
    pill: "bg-[#fff7ed] text-[#c2410c]",
    dot: "bg-[#ea580c]",
    en: "Expired",
    ar: "منتهي",
  },
  revoked: {
    pill: "bg-[#fef2f2] text-[#b91c1c]",
    dot: "bg-[#ef4444]",
    en: "Revoked",
    ar: "ملغي",
  },
};

export default function AccessLinksTable({
  links,
  onRevoke,
}: AccessLinksTableProps) {
  const { t } = useSettings();
  const types: Record<AccessLinkType, string> = {
    "Private space": t("Private space", "مساحة خاصة"),
    "Public guest": t("Public guest", "ضيف عام"),
    "Member invite": t("Member invite", "دعوة عضو"),
    Passwordless: t("Passwordless", "بدون كلمة مرور"),
  };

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
                    {types[item.type]}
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
                      {t(badge.en, badge.ar)}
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
