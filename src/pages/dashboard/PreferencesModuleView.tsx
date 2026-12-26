import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSettings } from "@/context/SettingsContext";
import Btn from "@/components/ui/Btn";
import AttendancePolicyCard from "@/components/dashboard/preferences/AttendancePolicyCard";
import AppearanceSecurityCard from "@/components/dashboard/preferences/AppearanceSecurityCard";
import DangerZoneCard from "@/components/dashboard/preferences/DangerZoneCard";
import DeleteDataModal from "@/components/dashboard/preferences/DeleteDataModal";
import TwoFactorConfirmModal from "@/components/dashboard/preferences/TwoFactorConfirmModal";
import { INITIAL_ADMIN_PREFERENCES } from "@/constants/dashboard/preferencesData";
import { useOrgQuery } from "@/hooks/queries/useOrgQueries";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { orgsService } from "@/services/directory.service";
import { profileService } from "@/services/profile.service";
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
  const [twoFactorModal, setTwoFactorModal] = useState<{ enabling: boolean } | null>(null);
  const [twoFactorError, setTwoFactorError] = useState<string | null>(null);
  const userQuery = useCurrentUserQuery();

  // Seed the form from the real organization policy once it arrives
  // (render-adjust pattern: guarded setState during render, no effect).
  const org = orgQuery.data?.data;
  const orgRules = ((org as { rules?: Record<string, unknown> } | undefined)?.rules ??
    {}) as Record<string, unknown>;
  const [loadedOrgId, setLoadedOrgId] = useState<string | null>(null);
  if (org && org.id !== loadedOrgId) {
    setLoadedOrgId(org.id);
    const rules = orgRules;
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
      dailyEmailSummary: ((settings.reports as { send_time?: string } | undefined)?.send_time != null) || prev.dailyEmailSummary,
    }));
  }

  // Two-step verification is a per-user setting (PATCH /me), not an org rule —
  // seed the toggle from the signed-in user.
  const me = userQuery.data;
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  if (me && me.id !== loadedUserId) {
    setLoadedUserId(me.id);
    setPrefs((prev) => ({
      ...prev,
      twoStepVerification: me.two_factor_enabled ?? prev.twoStepVerification,
    }));
  }

  const toggle = (key: ToggleFieldConfig["key"]) => {
    // 2FA flips immediately on the server (password-confirmed), so the toggle
    // opens the confirm modal instead of waiting for "Save changes".
    if (key === "twoStepVerification") {
      setTwoFactorError(null);
      setTwoFactorModal({ enabling: !prefs.twoStepVerification });
      return;
    }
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

  const twoFactorMutation = useMutation({
    mutationFn: (payload: { two_factor_enabled: boolean; password: string }) =>
      profileService.updateSecurity(payload),
    onSuccess: (res, variables) => {
      const enabled =
        res.data?.two_factor_enabled ?? variables.two_factor_enabled;
      setPrefs((prev) => ({ ...prev, twoStepVerification: enabled }));
      setTwoFactorModal(null);
      setTwoFactorError(null);
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
      toast.success(
        enabled
          ? t("Two-step verification is on.", "تم تفعيل التحقق بخطوتين.")
          : t("Two-step verification is off.", "تم إيقاف التحقق بخطوتين."),
      );
    },
    onError: (err) => {
      const apiErr = err as {
        message?: string;
        errors?: Record<string, string[]>;
      };
      const rawMsg = apiErr.errors?.password?.[0] ?? apiErr.message;
      setTwoFactorError(
        /password is incorrect/i.test(rawMsg ?? "")
          ? t("The password is incorrect.", "كلمة المرور غير صحيحة.")
          : t("Couldn't update two-step verification.", "تعذّر تحديث التحقق بخطوتين."),
      );
    },
  });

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
          // Org-wide 2FA requirement isn't edited here — keep the server's value.
          two_factor_required:
            (orgRules.two_factor_required as boolean | undefined) ?? false,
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

      <TwoFactorConfirmModal
        open={twoFactorModal !== null}
        enabling={twoFactorModal?.enabling ?? true}
        pending={twoFactorMutation.isPending}
        errorMessage={twoFactorError}
        onCancel={() => {
          setTwoFactorModal(null);
          setTwoFactorError(null);
        }}
        onConfirm={(password) =>
          twoFactorMutation.mutate({
            two_factor_enabled: twoFactorModal?.enabling ?? true,
            password,
          })
        }
      />
    </section>
  );
}
