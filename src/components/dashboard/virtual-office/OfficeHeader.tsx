import { RotateCcw, UserPlus } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

interface OfficeHeaderProps {
  workspaceName: string;
  canInvite: boolean;
  onResetView: () => void;
  onInviteClick: () => void;
}

export default function OfficeHeader({
  workspaceName,
  canInvite,
  onResetView,
  onInviteClick,
}: OfficeHeaderProps) {
  const { t } = useSettings();

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold text-text-ink">
          {t("Virtual office", "المكتب الافتراضي")}
        </h1>
        <p className="text-xs sm:text-sm text-text-sub">
          {workspaceName} ·{" "}
          {t(
            "walk into any room to join its meeting",
            "ادخل أي غرفة عشان تنضم للاجتماع بتاعها",
          )}
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onResetView}
          className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary text-xs font-medium text-text-ink hover:bg-[#f8fafc] dark:hover:bg-white/5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t("Reset view", "إعادة العرض")}
        </button>

        {canInvite && (
          <button
            type="button"
            onClick={onInviteClick}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-linear-to-r from-[#6a67f0] to-[#1e88e5] text-xs font-medium text-white hover:opacity-95 transition-opacity cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            {t("Invite", "دعوة")}
          </button>
        )}
      </div>
    </div>
  );
}
