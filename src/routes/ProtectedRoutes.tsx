import { useEffect, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { getRoleHomeRoute, getSavedOrgId, setSavedOrgId } from "@/lib/auth";
import type { UserRole } from "@/types/auth";
import { AppFrameSkeleton, AuthPageSkeleton } from "@/components/dashboard/skeletons";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

function AuthLoadingFallback() {
  return <AppFrameSkeleton />;
}

function GuestLoadingFallback() {
  return <AuthPageSkeleton />;
}

export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const location = useLocation();
  const { data: currentUser, isLoading, isFetching, isError } =
    useCurrentUserQuery();
  const queryClient = useQueryClient();

  // Self-heal the saved org id: a stale value (e.g. after switching
  // accounts) makes every org-scoped request fail with 403.
  const activeOrgId = currentUser?.activeMembership?.organization?.id;
  useEffect(() => {
    if (!activeOrgId) return;
    if (getSavedOrgId() !== activeOrgId) {
      setSavedOrgId(activeOrgId);
      queryClient.invalidateQueries();
    }
  }, [activeOrgId, queryClient]);

  const role = currentUser?.role as UserRole | undefined;
  const isAuthenticated = Boolean(currentUser);

  if (isError) {
    return <Navigate to="/auth/signin" state={{ from: location }} replace />;
  }

  if (isLoading || (isFetching && !currentUser)) {
    return <AuthLoadingFallback />;
  }

  if (!isAuthenticated || !role) {
    return <Navigate to="/auth/signin" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={getRoleHomeRoute(role)} replace />;
  }

  return <>{children}</>;
}

interface GuestRouteProps {
  children: ReactNode;
}

export function GuestRoute({ children }: GuestRouteProps) {
  const { data: currentUser, isLoading, isError } = useCurrentUserQuery();

  const role = currentUser?.role as UserRole | undefined;
  const isAuthenticated = Boolean(currentUser);

  if (isLoading) {
    return <GuestLoadingFallback />;
  }

  if (!isError && isAuthenticated && role) {
    return <Navigate to={getRoleHomeRoute(role)} replace />;
  }

  return <>{children}</>;
}