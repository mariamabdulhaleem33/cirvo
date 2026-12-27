import type { ApiLinkInfo } from "@/types/api";
import { useMutation } from "@tanstack/react-query";
import { guestService } from "@/services/officeExtras.service";
import type { AcceptLinkPayload } from "@/services/officeExtras.service";
import type { ApiErrorShape } from "@/services/apiClient";
import { useLocation, useNavigate } from "react-router-dom";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { getRoleHomeRoute, setSavedOrgId } from "@/lib/auth";
import type { UserRole } from "@/types/auth";

export const TEXT_BUTTON =
  "font-semibold text-[#4f46e5] underline-offset-2 hover:underline focus-visible:underline cursor-pointer dark:text-[#8b9aff]";

export interface LinkProps {
  token: string;
  link: ApiLinkInfo;
}

export const useAccept = (token: string) =>
  useMutation({
    mutationFn: (payload: AcceptLinkPayload) => guestService.acceptLink(token, payload),
  });

export const fieldError = (error: unknown, field: string) =>
  (error as Partial<ApiErrorShape> | null)?.errors?.[field]?.[0];

export function useOpenOrganization() {
  const navigate = useNavigate();
  const { refetch } = useCurrentUserQuery();
  return async (link: ApiLinkInfo, office = false) => {
    setSavedOrgId(link.organization.id);
    const role = (await refetch()).data?.role as UserRole | undefined;
    if (!role) return navigate("/auth/signin", { replace: true });
    if (!office) return navigate(getRoleHomeRoute(role), { replace: true });
    navigate(`/${role}/virtual-office`, {
      replace: true,
      state: link.room && { workspaceId: link.room.workspace_id, roomId: link.room.id },
    });
  };
}

export function useSignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  return () => navigate("/auth/signin", { state: { from: location } });
}
