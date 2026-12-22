import PreferenceToggleRow from "@/components/dashboard/preferences/PreferenceToggleRow";
import PreferencesCard from "@/components/dashboard/preferences/PreferencesCard";
import {
  POLICY_NUMERIC_FIELDS,
  POLICY_TOGGLE_FIELDS,
} from "@/constants/dashboard/preferencesData";
import type { AdminPreferencesState, ToggleFieldConfig } from "@/types/dashboard/preferences";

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
  return (
    <PreferencesCard title="Attendance policy">
      <div className="pb-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {POLICY_NUMERIC_FIELDS.map((field) => {
          const isNum = field.inputType === "number";
          return (
            <div key={field.key} className="space-y-1.5">
              <label className="block text-xs text-text-sub">{field.label}</label>
              <input
                type={field.inputType}
                min={field.min}
                value={prefs[field.key]}
                onChange={(e) => onUpdateField(field.key, e.target.value, isNum, field.min)}
                className="w-full h-11 rounded-xl border border-[#dce3ef] bg-[#f8fafc] px-3.5 text-sm font-medium text-text-ink tabular-nums focus:outline-none focus:border-[#2589f5]"
              />
            </div>
          );
        })}
      </div>

      {POLICY_TOGGLE_FIELDS.map((f) => (
        <PreferenceToggleRow
          key={f.key}
          title={f.title}
          description={f.description}
          checked={prefs[f.key]}
          onChange={() => onToggle(f.key)}
        />
      ))}
    </PreferencesCard>
  );
}