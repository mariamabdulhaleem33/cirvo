export type UserRole = "admin" | "mentor" | "student";

export interface AuthState {
  isAuthenticated: boolean;
  role: UserRole | null;
  token: string | null;
}