import { getAuthState, getRoleHomeRoute } from "@/lib/auth";
import type { UserRole } from "@/types/auth";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const location = useLocation();
  const { isAuthenticated, role } = getAuthState();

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
  const { isAuthenticated, role } = getAuthState();

  if (isAuthenticated && role) {
    return <Navigate to={getRoleHomeRoute(role)} replace />;
  }

  return <div>{children}</div>;
}
