import PreferenceToggleRow from "@/components/dashboard/preferences/PreferenceToggleRow";
import PreferencesCard from "@/components/dashboard/preferences/PreferencesCard";
import {
  SECURITY_TOGGLE_FIELDS,
} from "@/constants/dashboard/preferencesData";
import type { AdminPreferencesState, ToggleFieldConfig } from "@/types/dashboard/preferences";

interface AppearanceSecurityCardProps {
  prefs: AdminPreferencesState;
  onToggle: (key: ToggleFieldConfig["key"]) => void;
}

export default function AppearanceSecurityCard({
  prefs,
  onToggle,
}: AppearanceSecurityCardProps) {
  return (
    <PreferencesCard title="Appearance & security">
      {SECURITY_TOGGLE_FIELDS.map((f) => (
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