import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";

interface DeleteDataModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function DeleteDataModal({
  open,
  onCancel,
  onConfirm,
}: DeleteDataModalProps) {
  const { t } = useSettings();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-text-ink">
          Delete attendance data?
        </h3>
        <p className="text-sm text-text-sub">
          Records older than one year will be permanently removed and logged in
          the audit log.
        </p>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <div className="w-1/3">
            <Btn
              type="secondary"
              LinkLabel={t("Cancel", "إلغاء")}
              onClick={onCancel}
            />
          </div>
          <button
            type="button"
            onClick={onConfirm}
            className="h-10 px-5 rounded-lg bg-[#b91c1c] text-sm font-medium text-white hover:opacity-85 cursor-pointer"
          >{t("Delete data", "حذف البيانات")}</button>
        </div>
      </div>
    </div>
  );
}
