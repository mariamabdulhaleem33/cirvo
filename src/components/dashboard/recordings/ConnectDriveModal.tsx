import { useState } from "react";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/useSettings";

interface ConnectDriveModalProps {

  folder: string;
  isConnecting: boolean;
  onCancel: () => void;
  onConfirm: (folder: string) => void;
}

export default function ConnectDriveModal({
  folder,
  isConnecting,
  onCancel,
  onConfirm,
}: ConnectDriveModalProps) {
  const { t } = useSettings();
  const [name, setName] = useState(folder);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="connect-drive-title"
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim()) onConfirm(name.trim());
        }}
        className="w-full max-w-md rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5"
      >
        <div className="space-y-1.5">
          <h2 id="connect-drive-title" className="text-xl font-bold text-text-ink">
            {t("Connect Google Drive", "ربط Google Drive")}
          </h2>
          <p className="text-sm text-text-sub leading-relaxed">
            {t(
              "You sign in with Google next. Cirvo only sees the files it creates, inside a folder with this name.",
              "ستسجّل الدخول عبر Google في الخطوة التالية. يرى Cirvo الملفات التي ينشئها فقط، داخل مجلد بهذا الاسم.",
            )}
          </p>
        </div>

        <label className="block space-y-1.5 text-xs font-semibold text-text-ink">
          {t("Folder name", "اسم المجلد")}
          <input
            required
            maxLength={120}
            dir="auto"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-white/5 px-3.5 text-sm font-medium text-text-ink focus:outline-none focus:border-[#2589f5]"
          />
        </label>

        <div className="flex items-center justify-end gap-2.5">
          <Btn type="secondary" width="w-auto" LinkLabel={t("Cancel", "إلغاء")} onClick={onCancel} />
          <Btn
            type="main"
            width="w-auto"
            buttonType="submit"
            label={t("Continue to Google", "المتابعة إلى Google")}
            isLoading={isConnecting}
          />
        </div>
      </form>
    </div>
  );
}
