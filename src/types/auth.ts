export type UserRole = "admin" | "mentor" | "student" | "platform";

export type MembershipStatus = "active" | "invited" | "suspended" | (string & {});

export interface UserAvatar {
  color: string;
  face: string | null;
  skin: string;
  hair: string;
  hair_color: string;
}

export interface UserOrganization {
  id: string;
  name: string;
  slug: string;
  timezone: string;
  status: string;
  min_attendance_percent: number;
  ai_transcripts_available: boolean;
  created_at: string;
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

export interface UserMembership {
  id: string;
  role: string;
  status: string;
  sessions_revoked_at: string | null;
  organization: UserOrganization;
  created_at: string;
}

export interface CurrentUserData {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  is_platform_admin: boolean;
  two_factor_enabled: boolean;
  two_factor_required: boolean;
  avatar: UserAvatar | null;
  memberships: UserMembership[];
  support_access: unknown[];
  challenge_token?: string;
}

/** Flexible membership shape accepted from auth payloads. */
export interface AuthMembership {
  id?: string;
  role: UserRole;
  status?: string;
  organization?: UserOrganization;
  sessions_revoked_at?: string | null;
  created_at?: string;
}

/** Flexible user shape accepted from auth payloads. */
export interface AuthUser {
  id: string;
  name?: string;
  phone?: string;
  email?: string | null;
  is_platform_admin?: boolean;
  two_factor_enabled?: boolean;
  two_factor_required?: boolean;
  avatar?: UserAvatar | null;
  memberships?: AuthMembership[];
  support_access?: unknown[];
  challenge_token?: string;
}

export interface MeResponse {
  data: CurrentUserData;
}

export interface LoginResponse extends MeResponse {
  message?: string;
  /** Present on the 202 answer when two-step verification is required. */
  code?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  role: UserRole | null;
  user: AuthUser | null;
  activeOrganization: UserOrganization | null;
  memberships: AuthMembership[];
}

export type AuthFormKey =
  | "signin"
  | "register-company"
  | "forgot-password"
  | "reset-password"
  | "verify-login";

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

export interface ForgotPasswordPayload {
  phone: string;
  country?: string;
}

export interface ResetPasswordPayload {
  phone?: string;
  code: string;
  password: string;
  password_confirmation: string;
  country?: string;
}

export interface MessageResponse {
  message: string;
}