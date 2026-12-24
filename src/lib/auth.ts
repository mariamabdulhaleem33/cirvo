import type {
  AuthMembership,
  AuthState,
  AuthUser,
  CurrentUserData,
  MeResponse,
  UserRole,
} from "@/types/auth";

const ACTIVE_ORG_KEY = "cirvo_active_org_id";

export function getRoleHomeRoute(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin/overview";
    case "mentor":
      return "/mentor/home";
    case "student":
      return "/student/home";
    case "platform":
      return "/platform/requests";
  }
}

export function getSavedOrgId(): string | null {
  return sessionStorage.getItem(ACTIVE_ORG_KEY);
}

export function setSavedOrgId(orgId: string): void {
  sessionStorage.setItem(ACTIVE_ORG_KEY, orgId);
}

export function clearSavedOrgId(): void {
  sessionStorage.removeItem(ACTIVE_ORG_KEY);
}

export function extractAuthUser(
  payload?: MeResponse | AuthUser | null
): AuthUser | null {
  if (!payload) return null;

  const raw =
    "data" in payload && payload.data
      ? payload.data
      : (payload as MeResponse);

  if ("user" in raw && raw.user && typeof raw.user === "object") {
    const rawUser = raw.user as AuthUser;
    const rawContainer = raw as MeResponse & { memberships?: AuthMembership[] };
    return {
      ...rawUser,
      id: rawUser.id ?? "",
      memberships:
        rawUser.memberships ?? rawContainer.memberships ?? [],
      two_factor_required:
        rawUser.two_factor_required ??
        (rawContainer.data as CurrentUserData | undefined)?.two_factor_required,
    };
  }

  if ("id" in raw && raw.id) {
    return raw as AuthUser;
  }

  return null;
}

export function resolveActiveMembership(
  memberships: AuthMembership[] = []
): AuthMembership | null {
  if (!memberships.length) return null;

  const activeOnly = memberships.filter(
    (m) => !m.status || m.status.toLowerCase() === "active"
  );
  const candidates = activeOnly.length ? activeOnly : memberships;

  const savedId = getSavedOrgId();
  if (savedId) {
    const matched = candidates.find((m) => m.organization?.id === savedId);
    if (matched) return matched;
  }

  return candidates[0];
}

export function buildAuthState(
  payload?: MeResponse | AuthUser | null
): AuthState {
  const user = extractAuthUser(payload);

  if (!user) {
    return {
      isAuthenticated: false,
      role: null,
      user: null,
      activeOrganization: null,
      memberships: [],
    };
  }

  const memberships = user.memberships ?? [];
  const active = resolveActiveMembership(memberships);

  return {
    isAuthenticated: true,
    role: active?.role ?? null,
    user,
    activeOrganization: active?.organization ?? null,
    memberships,
  };
}