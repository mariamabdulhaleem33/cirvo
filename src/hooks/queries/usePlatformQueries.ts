import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  platformService,
  type PlatformContactMessagesQuery,
} from "@/services/platform.service";

export function usePlatformOrgsQuery(enabled = true) {
  return useQuery({
    queryKey: ["platform", "organizations"],
    queryFn: () => platformService.listOrgs(),
    enabled,
  });
}

export function usePlatformContactMessagesQuery(
  params: PlatformContactMessagesQuery = {},
  enabled = true,
) {
  const status = params.status ?? "all";
  const page = params.page ?? 1;
  return useQuery({
    queryKey: ["platform", "contact-messages", status, page],
    queryFn: () =>
      platformService.listContactMessages({
        ...(params.status ? { status: params.status } : {}),
        page,
      }),
    enabled,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function usePlatformOpenContactCountQuery(enabled = true) {
  const query = usePlatformContactMessagesQuery({}, enabled);
  const open =
    query.data?.meta?.open ??
    query.data?.data.filter((message) => !message.handled_at).length ??
    0;
  return { ...query, data: open };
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

export function useSetContactMessageHandledMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ messageId, handled }: { messageId: string; handled: boolean }) =>
      platformService.setContactMessageHandled(messageId, handled),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["platform", "contact-messages"] }),
  });
}
