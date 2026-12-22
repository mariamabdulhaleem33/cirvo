import type { AdminPreferencesState, NumericPolicyField, ToggleFieldConfig } from "@/types/dashboard/preferences";

export const INITIAL_ADMIN_PREFERENCES: AdminPreferencesState = {
  timezone: "Africa/Cairo (UTC+2)",
  gracePeriodMin: 10,
  heartbeatEverySec: 30,
  minimumAttendance: "80%",
  trackIdleTimeSeparately: true,
  allowBreaks: true,
  latenessAlertsForMentors: false,
  darkMode: true,
  arabicInterface: true,
  recordingConsentNotice: true,
  dailyEmailSummary: true,
  twoStepVerification: false,
};


export const POLICY_NUMERIC_FIELDS: NumericPolicyField[] = [
  { key: "timezone", label: "Time zone", inputType: "text" },
  { key: "gracePeriodMin", label: "Grace period (min)", inputType: "number", min: 0 },
  { key: "heartbeatEverySec", label: "Heartbeat every (sec)", inputType: "number", min: 5 },
  { key: "minimumAttendance", label: "Minimum attendance", inputType: "text" },
];

export const POLICY_TOGGLE_FIELDS: ToggleFieldConfig[] = [
  { key: "trackIdleTimeSeparately", title: "Track idle time separately", description: "Shown as idle, not absent" },
  { key: "allowBreaks", title: "Allow breaks", description: "Members can start and end a break" },
  { key: "latenessAlertsForMentors", title: "Lateness alerts for mentors", description: "" },
];

export const SECURITY_TOGGLE_FIELDS: ToggleFieldConfig[] = [
  { key: "darkMode", title: "Dark mode", description: "" },
  { key: "arabicInterface", title: "Arabic interface", description: "" },
  { key: "recordingConsentNotice", title: "Recording consent notice", description: "Shown to everyone when a recording starts" },
  { key: "dailyEmailSummary", title: "Daily email summary", description: "8:00 AM to 3 recipients" },
  { key: "twoStepVerification", title: "Two-step verification", description: "Soon" },
];