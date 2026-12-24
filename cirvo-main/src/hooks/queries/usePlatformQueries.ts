import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { platformService } from "@/services/platform.service";

/** Platform-admin queries — not org-scoped. */

export function usePlatformOrgsQuery(enabled = true) {
  return useQuery({
    queryKey: ["platform", "organizations"],
    queryFn: () => platformService.listOrgs(),
    enabled,
  });
}

function useInvalidateOrgs() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({ queryKey: ["platform", "organizations"] });
}

export function useApproveOrgMutation() {
  const invalidate = useInvalidateOrgs();
  return useMutation({
    mutationFn: (orgId: string) => platformService.approve(orgId),
    onSuccess: invalidate,
  });
}

export function useRejectOrgMutation() {
  const invalidate = useInvalidateOrgs();
  return useMutation({
    mutationFn: ({ orgId, reason }: { orgId: string; reason: string }) =>
      platformService.reject(orgId, reason),
    onSuccess: invalidate,
  });
}

export function useSuspendOrgMutation() {
  const invalidate = useInvalidateOrgs();
  return useMutation({
    mutationFn: (orgId: string) => platformService.suspend(orgId),
    onSuccess: invalidate,
  });
}

export function useReactivateOrgMutation() {
  const invalidate = useInvalidateOrgs();
  return useMutation({
    mutationFn: (orgId: string) => platformService.reactivate(orgId),
    onSuccess: invalidate,
  });
}
