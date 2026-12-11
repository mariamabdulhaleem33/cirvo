import type { AuthState, UserRole } from "@/types/auth";

const TOKEN_KEY = "cirvo_token";
const ROLE_KEY = "cirvo_role";

export function getRoleHomeRoute(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin/overview";
    case "mentor":
      return "/mentor/home";
    case "student":
      return "/student/home";
  }
}

export function getAuthState(): AuthState {
  const token = localStorage.getItem(TOKEN_KEY);
  const role = localStorage.getItem(ROLE_KEY) as UserRole | null;

  if (!token || !role) {
    return { isAuthenticated: false, role: null, token: null };
  }

  return { isAuthenticated: true, role, token };
}

export function setAuthSession(token: string, role: UserRole) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ROLE_KEY, role);
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
}