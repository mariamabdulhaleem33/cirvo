import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/useSettings";

interface DisconnectDriveModalProps {
  open: boolean;
  isDisconnecting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function DisconnectDriveModal({
  open,
  isDisconnecting,
  onCancel,
  onConfirm,
}: DisconnectDriveModalProps) {
  const { t } = useSettings();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-text-ink">
            {t("Disconnect Google Drive?", "قطع الاتصال بـ Google Drive؟")}
          </h2>
          <p className="text-sm text-text-sub leading-relaxed">
            {t(
              "New recordings will wait as Pending until you reconnect. Files already in Drive stay there.",
              "ستنتظر التسجيلات الجديدة حتى تعيد الاتصال. الملفات الموجودة في Drive تبقى مكانها.",
            )}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <div>
            <Btn
              type="secondary"
              LinkLabel={t("Keep Connected", "البقاء متصلًا")}
              onClick={onCancel}
            />
          </div>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDisconnecting}
            className="h-10 px-5 rounded-lg bg-[#b91c1c] text-sm font-medium text-white hover:opacity-85 transition-opacity cursor-pointer disabled:cursor-wait disabled:opacity-50"
          >{t("Disconnect", "قطع الاتصال")}</button>
        </div>
      </div>
    </div>
  );
}
