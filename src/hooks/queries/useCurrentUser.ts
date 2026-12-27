import { resolveActiveMembership, setSavedOrgId } from "@/lib/auth";
import { apiClient } from "@/services/apiClient";
import type { MeResponse } from "@/types/auth";
import { queryOptions, useQuery } from "@tanstack/react-query";

export function getInitials(name?: string): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  return parts.length === 1
    ? parts[0].slice(0, 2).toUpperCase()
    : `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const currentUserQuery = queryOptions({
  queryKey: ["current-user"],
  queryFn: async () => {
    const { data } = await apiClient.get<MeResponse>("/api/v1/me");
    const user = data.data;
    const activeMembership = resolveActiveMembership(user.memberships) ?? undefined;

    if (activeMembership) setSavedOrgId(activeMembership.organization.id);

    const platformRole =
      !activeMembership && user.is_platform_admin ? ("platform" as const) : undefined;

    return {
      ...user,
      initials: getInitials(user.name),
      activeMembership,
      role: activeMembership?.role ?? platformRole,
      organizationName: activeMembership?.organization?.name,
      timezone: activeMembership?.organization?.timezone ?? "Africa/Cairo",
    };
  },
  staleTime: 5 * 60 * 1000,
  retry: 1,
});

export const useCurrentUserQuery = () => useQuery(currentUserQuery);
