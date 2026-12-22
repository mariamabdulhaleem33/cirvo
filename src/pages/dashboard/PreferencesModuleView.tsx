import { useState } from "react";
import { useSettings } from "@/context/SettingsContext";
import Btn from "@/components/ui/Btn";
import AttendancePolicyCard from "@/components/dashboard/preferences/AttendancePolicyCard";
import AppearanceSecurityCard from "@/components/dashboard/preferences/AppearanceSecurityCard";
import DangerZoneCard from "@/components/dashboard/preferences/DangerZoneCard";
import DeleteDataModal from "@/components/dashboard/preferences/DeleteDataModal";
import { INITIAL_ADMIN_PREFERENCES } from "@/constants/dashboard/preferencesData";
import type {
  AdminPreferencesState,
  PreferencesRole,
  ToggleFieldConfig,
} from "@/types/dashboard/preferences";

export default function PreferencesModuleView({
  role,
}: {
  role: PreferencesRole;
}) {
  const { t } = useSettings();
  const [prefs, setPrefs] = useState<AdminPreferencesState>(
    INITIAL_ADMIN_PREFERENCES,
  );
  const [dangerOpen, setDangerOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const toggle = (key: ToggleFieldConfig["key"]) => {
    setSavedNotice(false);
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const updateField = (
    key:
      | "timezone"
      | "gracePeriodMin"
      | "heartbeatEverySec"
      | "minimumAttendance",
    raw: string,
    isNumber: boolean,
    min = 0,
  ) => {
    setSavedNotice(false);
    setPrefs((prev) => ({
      ...prev,
      [key]: isNumber ? Math.max(min, Number(raw)) : raw,
    }));
  };

  const handleSave = () => {
    setSavedNotice(true);
    console.info(`Saved ${role} preferences:`, prefs);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
            {t("Preferences", "التفضيلات")}
          </h1>
          <p className="text-sm text-text-sub">
            {t(
              "Organization rules that shape attendance and access.",
              "قواعد المؤسسة اللي بتحدد الحضور والوصول."
            )}
          </p>
        </div>
        <div className="w-full sm:w-auto sm:min-w-40">
          <Btn type="main" label={t("Save changes", "حفظ التغييرات")} onClick={handleSave} />
        </div>
      </div>

      {savedNotice && (
        <div className="rounded-2xl border border-[#bbf7d0] dark:border-[#059669]/30 bg-[#ecfdf5] dark:bg-[#059669]/10 px-4 py-3 text-xs font-medium text-[#059669] dark:text-[#34d399]">
          {t("Organization preferences saved.", "تم حفظ تفضيلات المؤسسة.")}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 items-start">
        <div className="gap-6 grid grid-cols-1 lg:grid-cols-2">
          <AttendancePolicyCard
            prefs={prefs}
            onUpdateField={updateField}
            onToggle={toggle}
          />
          <AppearanceSecurityCard prefs={prefs} onToggle={toggle} />
        </div>
        <DangerZoneCard onDeleteClick={() => setDangerOpen(true)} />
      </div>

      <DeleteDataModal
        open={dangerOpen}
        onCancel={() => setDangerOpen(false)}
        onConfirm={() => {
          setDangerOpen(false);
          console.info(`Purged attendance data > 1 year (${role})`);
        }}
      />
    </section>
  );
}
