import PreferenceToggleRow from "@/components/dashboard/preferences/PreferenceToggleRow";
import PreferencesCard from "@/components/dashboard/preferences/PreferencesCard";
import {
  POLICY_NUMERIC_FIELDS,
  POLICY_TOGGLE_FIELDS,
} from "@/constants/dashboard/preferencesData";
import type { AdminPreferencesState, ToggleFieldConfig } from "@/types/dashboard/preferences";
import { useSettings } from "@/context/SettingsContext";

interface AttendancePolicyCardProps {
  prefs: AdminPreferencesState;
  onUpdateField: (
    key: "timezone" | "gracePeriodMin" | "heartbeatEverySec" | "minimumAttendance",
    raw: string,
    isNumber: boolean,
    min?: number,
  ) => void;
  onToggle: (key: ToggleFieldConfig["key"]) => void;
}

export default function AttendancePolicyCard({
  prefs,
  onUpdateField,
  onToggle,
}: AttendancePolicyCardProps) {
  const { t } = useSettings();

  const POLICY_LABELS: Record<string, [string, string]> = {
    timezone: ["Time zone", "المنطقة الزمنية"],
    gracePeriodMin: ["Grace period (min)", "فترة السماح (بالدقائق)"],
    heartbeatEverySec: ["Heartbeat every (sec)", "نبضة كل (ثوانٍ)"],
    minimumAttendance: ["Minimum attendance", "الحد الأدنى للحضور"],
  };
  const TOGGLE_LABELS: Record<string, [string, string]> = {
    trackIdleTimeSeparately: ["Track idle time separately", "تتبع وقت الخمول منفصلًا"],
    allowBreaks: ["Allow breaks", "السماح بالاستراحات"],
    latenessAlertsForMentors: ["Lateness alerts for mentors", "تنبيهات التأخير للمنتورز"],
  };
  const TOGGLE_DESCS: Record<string, [string, string]> = {
    trackIdleTimeSeparately: ["Shown as idle, not absent", "يظهر كخامل، وليس غائبًا"],
    allowBreaks: ["Members can start and end a break", "الأعضاء يقدروا يبدأوا وينهوا استراحة"],
  };

  return (
    <PreferencesCard title={t("Attendance policy", "سياسة الحضور")}>
      <div className="pb-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {POLICY_NUMERIC_FIELDS.map((field) => {
          const isNum = field.inputType === "number";
          return (
            <div key={field.key} className="space-y-1.5">
              <label className="block text-xs text-text-sub">{t(...(POLICY_LABELS[field.key] ?? [field.label, field.label]))}</label>
              <input
                type={field.inputType}
                min={field.min}
                value={prefs[field.key]}
                onChange={(e) => onUpdateField(field.key, e.target.value, isNum, field.min)}
                className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-[#f8fafc] dark:bg-white/5 px-3.5 text-sm font-medium text-text-ink tabular-nums focus:outline-none focus:border-[#2589f5]"
              />
            </div>
          );
        })}
      </div>

      {POLICY_TOGGLE_FIELDS.map((f) => (
        <PreferenceToggleRow
          key={f.key}
          title={t(...(TOGGLE_LABELS[f.key] ?? [f.title, f.title]))}
          description={f.description ? t(...(TOGGLE_DESCS[f.key] ?? [f.description, f.description])) : ""}
          checked={prefs[f.key]}
          onChange={() => onToggle(f.key)}
        />
      ))}
    </PreferencesCard>
  );
}