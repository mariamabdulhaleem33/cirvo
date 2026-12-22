import { useState } from "react";
import { X } from "lucide-react";
import { ACCESS_LINK_DESTINATIONS } from "@/constants/dashboard/admin/accessLinksData";
import type {
  AccessLinkType,
  CreateAccessLinkPayload,
} from "@/types/dashboard/admin/accessLinks";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";

interface CreateAccessLinkModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: CreateAccessLinkPayload) => void;
}

export default function CreateAccessLinkModal({
  open,
  onClose,
  onCreate,
}: CreateAccessLinkModalProps) {
  const { t } = useSettings();

  const [type, setType] = useState<AccessLinkType>("Public guest");
  const [destination, setDestination] = useState<string>(
    ACCESS_LINK_DESTINATIONS[0]
  );
  const [expiresIn, setExpiresIn] = useState("7 days");
  const [maxUses, setMaxUses] = useState(20);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({ type, destination, expiresIn, maxUses });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-lg rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">{t("Create link", "أنشئ رابط")}</h2>
            <p className="text-sm text-text-sub">{t("Scoped access with optional expiration and usage cap.", "وصول محدود النطاق مع انتهاء اختياري وحد أقصى للاستخدام.")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close modal", "إغلاق النافذة")}
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] dark:bg-white/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">{t("Type", "النوع")}</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as AccessLinkType)}
                className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3 text-sm text-text-ink"
              >
                <option value="Private space">{t("Private space", "مساحة خاصة")}</option>
                <option value="Public guest">{t("Public guest", "ضيف عام")}</option>
                <option value="Member invite">{t("Member invite", "دعوة عضو")}</option>
                <option value="Passwordless">{t("Passwordless", "بدون كلمة مرور")}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">{t("Destination", "الوجهة")}</label>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3 text-sm text-text-ink"
              >
                {ACCESS_LINK_DESTINATIONS.map((dest) => (
                  <option key={dest} value={dest}>
                    {dest}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">{t("Expires", "الانتهاء")}</label>
              <select
                value={expiresIn}
                onChange={(e) => setExpiresIn(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3 text-sm text-text-ink"
              >
                <option value="15 minutes">15 minutes</option>
                <option value="7 days">7 days</option>
                <option value="30 days">30 days</option>
                <option value="Never expires">{t("Never expires", "لا ينتهي أبدًا")}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">{t("Max uses", "أقصى استخدامات")}</label>
              <input
                type="number"
                min={1}
                value={maxUses}
                onChange={(e) => setMaxUses(Math.max(1, Number(e.target.value)))}
                className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 text-sm text-text-ink tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Btn
              type="secondary"
              LinkLabel={t("Cancel", "إلغاء")}
              onClick={onClose}
              width="w-auto px-5"
            />
            <Btn type="main" label={t("Create link", "أنشئ رابط")} width="w-auto px-5" />
          </div>
        </form>
      </div>
    </div>
  );
}