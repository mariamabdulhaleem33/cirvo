import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSettings } from "@/context/SettingsContext";
import Btn from "@/components/ui/Btn";
import AttendancePolicyCard from "@/components/dashboard/preferences/AttendancePolicyCard";
import AppearanceSecurityCard from "@/components/dashboard/preferences/AppearanceSecurityCard";
import DangerZoneCard from "@/components/dashboard/preferences/DangerZoneCard";
import DeleteDataModal from "@/components/dashboard/preferences/DeleteDataModal";
import { INITIAL_ADMIN_PREFERENCES } from "@/constants/dashboard/preferencesData";
import { useOrgQuery } from "@/hooks/queries/useOrgQueries";
import { orgsService } from "@/services/directory.service";
import { attendanceService } from "@/services/attendance.service";
import { getSavedOrgId } from "@/lib/auth";
import type {
  AdminPreferencesState,
  PreferencesRole,
  ToggleFieldConfig,
} from "@/types/dashboard/preferences";
import { FormPageSkeleton } from "@/components/dashboard/skeletons";

export default function PreferencesModuleView({
  role,
}: {
  role: PreferencesRole;
}) {
  void role;
  const { t } = useSettings();
  const queryClient = useQueryClient();
  const orgQuery = useOrgQuery();
  const [prefs, setPrefs] = useState<AdminPreferencesState>(
    INITIAL_ADMIN_PREFERENCES,
  );
  const [dangerOpen, setDangerOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Seed the form from the real organization policy once it arrives
  // (render-adjust pattern: guarded setState during render, no effect).
  const org = orgQuery.data?.data;
  const [loadedOrgId, setLoadedOrgId] = useState<string | null>(null);
  if (org && org.id !== loadedOrgId) {
    setLoadedOrgId(org.id);
    const rules = (org as { rules?: Record<string, unknown> }).rules ?? {};
    const settings = (org.settings ?? {}) as Record<string, unknown>;
    setPrefs((prev) => ({
      ...prev,
      timezone: (org.timezone as string | undefined) ?? prev.timezone,
      minimumAttendance:
        (org.min_attendance_percent as number | undefined) != null
          ? `${org.min_attendance_percent}%`
          : prev.minimumAttendance,
      trackIdleTimeSeparately: (rules.idle_tracking as boolean | undefined) ?? prev.trackIdleTimeSeparately,
      allowBreaks: (rules.breaks_allowed as boolean | undefined) ?? prev.allowBreaks,
      latenessAlertsForMentors: (rules.mentor_lateness_alerts as boolean | undefined) ?? prev.latenessAlertsForMentors,
      recordingConsentNotice: (rules.recording_consent_notice as boolean | undefined) ?? prev.recordingConsentNotice,
      twoStepVerification: (rules.two_factor_required as boolean | undefined) ?? prev.twoStepVerification,
      dailyEmailSummary: ((settings.reports as { send_time?: string } | undefined)?.send_time != null) || prev.dailyEmailSummary,
    }));
  }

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

  const saveMutation = useMutation({
    mutationFn: () => {
      const orgId = getSavedOrgId()!;
      const minPct = parseInt(String(prefs.minimumAttendance), 10);
      return orgsService.update(orgId, {
        timezone: String(prefs.timezone).split(" ")[0] || "Africa/Cairo",
        settings: {
          min_attendance_percent: Number.isNaN(minPct) ? 80 : minPct,
          idle_tracking: prefs.trackIdleTimeSeparately,
          breaks_allowed: prefs.allowBreaks,
          mentor_lateness_alerts: prefs.latenessAlertsForMentors,
          recording_consent_notice: prefs.recordingConsentNotice,
          two_factor_required: prefs.twoStepVerification,
        },
      });
    },
    onSuccess: () => {
      setSavedNotice(true);
      queryClient.invalidateQueries({ queryKey: ["org"] });
    },
    onError: () =>
      toast.error(
        t("Couldn't save. Only admins can change organization settings.", "تعذّر الحفظ. يمكن للمسؤولين فقط تغيير إعدادات المؤسسة."),
      ),
  });

  const purgeMutation = useMutation({
    mutationFn: () => attendanceService.clearHistory(getSavedOrgId()!),
    onSuccess: () => toast.success(t("Attendance history cleared", "تم مسح سجل الحضور")),
    onError: () => toast.error(t("Couldn't clear the history.", "تعذّر مسح السجل.")),
  });

  const handleSave = () => {
    setSavedNotice(false);
    saveMutation.mutate();
  };

  if (orgQuery.isLoading) {
    return <FormPageSkeleton />;
  }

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
              "قواعد المؤسسة التي تحدد الحضور والوصول."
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
          purgeMutation.mutate();
        }}
      />
    </section>
  );
}
