import { HardDrive } from "lucide-react";
import type { DriveConnectionState } from "@/types/dashboard/recordings";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";

interface DriveConnectionCardProps {
  drive: DriveConnectionState;
  onChangeFolder: () => void;
  onRequestDisconnect: () => void;
  onReconnect: () => void;
}

export default function DriveConnectionCard({
  drive,
  onChangeFolder,
  onRequestDisconnect,
  onReconnect,
}: DriveConnectionCardProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary px-5 py-4 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="h-11 w-11 rounded-2xl bg-[#eff6ff] text-[#2563eb] flex items-center justify-center shrink-0">
          <HardDrive className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-text-ink truncate">
            {drive.connected
              ? "Google Drive, connected"
              : "Google Drive, disconnected"}
          </p>
          <p className="text-xs text-text-sub truncate">
            {drive.accountEmail} → {drive.folderPath}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 items-center gap-2.5">
        {drive.connected ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] px-3 py-1 text-xs font-medium text-[#059669]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />{t("Connected", "المتصل")}</span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef2f2] px-3 py-1 text-xs font-medium text-[#dc2626]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444]" />{t("Disconnected", "انقطع الاتصال")}</span>
        )}

        <Btn
          type="secondary"
          LinkLabel={t("Change folder", "تغيير المجلد")}
          onClick={onChangeFolder}
        />

        {drive.connected ? (
          <Btn
            type="secondary"
            LinkLabel={t("Disconnect", "قطع الاتصال")}
            onClick={onRequestDisconnect}
          />
        ) : (
          <Btn
            type="main"
            label={t("Reconnect", "إعادة الاتصال")}
            onClick={onReconnect}
          />
        )}
      </div>
    </div>
  );
}