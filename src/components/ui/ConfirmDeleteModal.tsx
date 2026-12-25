import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";

interface ConfirmDeleteModalProps {
  title: string;
  description: string;
  confirmLabel: string;
  isDeleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Shared destructive-action confirm modal (same chrome as the dashboard modals). */
export default function ConfirmDeleteModal({
  title,
  description,
  confirmLabel,
  isDeleting,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const { t } = useSettings();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-text-ink dark:text-white">
          {title}
        </h3>
        <p className="text-sm text-text-sub">{description}</p>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <div className="w-1/3">
            <Btn type="secondary" LinkLabel={t("Cancel", "إلغاء")} onClick={onCancel} />
          </div>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="h-10 px-5 rounded-lg bg-[#b91c1c] text-sm font-medium text-white hover:opacity-85 cursor-pointer disabled:opacity-50"
          >
            {isDeleting ? t("Please wait...", "لحظة من فضلك...") : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
