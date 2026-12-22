import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";

interface DangerZoneCardProps {
  onDeleteClick: () => void;
}

export default function DangerZoneCard({ onDeleteClick }: DangerZoneCardProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-3xl border border-[#fca5a5] bg-white dark:bg-bg-secondary p-5 sm:p-6 space-y-3">
      <h2 className="text-sm font-bold text-text-ink">{t("Danger zone", "منطقة الخطر")}</h2>
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-0.5 ">
          <p className="text-sm font-medium text-text-ink">{t("Delete attendance data older than one year", "حذف بيانات الحضور الأقدم من سنة")}</p>
          <p className="text-xs text-text-sub">
            This can’t be undone, and it’s recorded in the audit log.
          </p>
        </div>
        <div className="w-1/4">
          <Btn
            type="secondary"
            LinkLabel={t("Delete data", "حذف البيانات")}
            onClick={onDeleteClick}
          />
        </div>
      </div>
    </div>
  );
}
