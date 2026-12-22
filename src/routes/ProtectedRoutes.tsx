import { getRoleHomeRoute } from "@/lib/auth";
import { useMeQuery } from "@/hooks/queries/useAuth";
import type { UserRole } from "@/types/auth";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

function AuthLoadingFallback() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-bg-primary text-text-sub text-sm">
      Loading...
    </div>
  );
}

export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const location = useLocation();
  const { authState, isLoading, isFetching, isError } = useMeQuery(true);

  if (isError) {
    return <Navigate to="/auth/signin" state={{ from: location }} replace />;
  }

  if (isLoading || (isFetching && !authState.user)) {
    return <AuthLoadingFallback />;
  }

  if (!authState.isAuthenticated || !authState.role) {
    return <Navigate to="/auth/signin" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(authState.role)) {
    return <Navigate to={getRoleHomeRoute(authState.role)} replace />;
  }

  return <>{children}</>;
}

interface GuestRouteProps {
  children: ReactNode;
}

export function GuestRoute({ children }: GuestRouteProps) {
  const { authState, isLoading, isError } = useMeQuery(true);

  if (isLoading) {
    return <AuthLoadingFallback />;
  }

  if (!isError && authState.isAuthenticated && authState.role) {
    return <Navigate to={getRoleHomeRoute(authState.role)} replace />;
  }

  return <>{children}</>;
}