export type UserRole = "admin" | "mentor" | "student";

export type MembershipStatus = "active" | "invited" | "suspended" | (string & {});

export interface AuthAvatar {
  color?: string;
  face?: string | null;
  skin?: string;
  hair?: string;
  hair_color?: string;
}

export interface OrganizationRules {
  idle_tracking?: boolean;
  breaks_allowed?: boolean;
  mentor_lateness_alerts?: boolean;
  recording_consent_notice?: boolean;
  two_factor_required?: boolean;
}

export interface OrganizationSettings {
  reports?: {
    send_time?: string;
    weekly_day?: number;
  };
}

export interface AuthOrganization {
  id: string;
  name: string;
  slug?: string;
  timezone?: string;
  status?: string;
  min_attendance_percent?: number;
  ai_transcripts_available?: boolean;
  rules?: OrganizationRules;
  settings?: OrganizationSettings;
  created_at?: string;
}

export interface AuthMembership {
  id: string;
  role: UserRole;
  status: MembershipStatus;
  sessions_revoked_at?: string | null;
  organization: AuthOrganization;
  created_at?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  is_platform_admin?: boolean;
  two_factor_enabled?: boolean;
  two_factor_required?: boolean;
  challenge_token?: string;
  avatar?: AuthAvatar | null;
  memberships?: AuthMembership[];
  support_access?: unknown[];
}

export interface MePayload extends AuthUser {
  user?: AuthUser;
}

export interface MeResponse {
  data?: MePayload;
  user?: AuthUser;
  memberships?: AuthMembership[];
  support_access?: unknown[];
  two_factor_required?: boolean;
  challenge_token?: string;
}

export interface LoginResponse extends MeResponse {
  message?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  role: UserRole | null;
  user: AuthUser | null;
  activeOrganization: AuthOrganization | null;
  memberships: AuthMembership[];
}

export type AuthFormKey =
  | "signin"
  | "register-company"
  | "forgot-password"
  | "reset-password";

export interface AuthFieldConfig {
  name: string;
  label?: string;
  type: "text" | "email" | "password" | "tel" | "otp";
  placeholder?: string;
  otpLength?: number;
}

export interface AuthFormConfig {
  backLink?: {
    label: string;
    to?: string;
  };
  title: string;
  subtitle: string;
  submitLabel: string;
  fields: AuthFieldConfig[];
  showForgotPasswordLink?: boolean;
  footerText?: string;
  footerLinkLabel?: string;
  footerLinkTo?: string;
}

export interface FieldProps {
  field: AuthFieldConfig;
  value: string;
  onChange: (name: string, value: string) => void;
}

export interface RegisterCompanyPayload {
  company_name: string;
  name: string;
  phone: string;
  password: string;
  password_confirmation: string;
  student_count: string;
  terms: "true" | "false" | boolean;
}

export interface RegisterCompanyResponse {
  message: string;
}