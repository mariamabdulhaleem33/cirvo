export type PreferencesRole = "admin" | "mentor" | "student";

export interface AdminPreferencesState {
  timezone: string;
  gracePeriodMin: number;
  heartbeatEverySec: number;
  minimumAttendance: string;
  trackIdleTimeSeparately: boolean;
  allowBreaks: boolean;
  latenessAlertsForMentors: boolean;

  darkMode: boolean;
  arabicInterface: boolean;
  recordingConsentNotice: boolean;
  dailyEmailSummary: boolean;
  twoStepVerification: boolean;
}

export interface NumericPolicyField {
  key: "timezone" | "gracePeriodMin" | "heartbeatEverySec" | "minimumAttendance";
  label: string;
  inputType: "text" | "number";
  min?: number;
}

export interface ToggleFieldConfig {
  key:
    | "trackIdleTimeSeparately"
    | "allowBreaks"
    | "latenessAlertsForMentors"
    | "darkMode"
    | "arabicInterface"
    | "recordingConsentNotice"
    | "dailyEmailSummary"
    | "twoStepVerification";
  title: string;
  description: string;
}
