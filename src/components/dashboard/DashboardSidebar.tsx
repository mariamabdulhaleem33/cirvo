import { Link, NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ChevronsUpDown, LogOut } from "lucide-react";
import Logo from "@/assets/images/Logo.png";
import {
  DASHBOARD_NAV_BY_ROLE,
  ICON_MAP,
} from "@/constants/dashboard/navigation";
import { useLogoutMutation } from "@/hooks/queries/useAuth";
import {
  getInitials,
  useCurrentUserQuery,
} from "@/hooks/queries/useCurrentUser";
import { clearSavedOrgId } from "@/lib/auth";
import type { UserRole } from "@/types/auth";

interface DashboardSidebarProps {
  role: UserRole;
  onLogout?: () => void | Promise<void>;
}

export default function DashboardSidebar({
  role,
  onLogout,
}: DashboardSidebarProps) {
  const navigate = useNavigate();
  const logoutMutation = useLogoutMutation();
  const { data: currentUser } = useCurrentUserQuery();

  const groups = DASHBOARD_NAV_BY_ROLE[role] ?? [];

  const orgName = currentUser?.organizationName ?? "Mentorship HQ";
  const timezone = currentUser?.timezone ?? "Africa/Cairo";
  const userName = currentUser?.name ?? "User";
  const userInitials = currentUser?.initials ?? getInitials(userName);
  const avatarColor = currentUser?.avatar?.color;
  const displayRole = currentUser?.role ?? role;

  const handleLogoutClick = async () => {
    if (logoutMutation.isPending) return;

    try {
      await logoutMutation.mutateAsync();
      toast.success("Signed out successfully.");
    } catch (err) {
      const apiErr = err as { message?: string };
      toast.error(apiErr.message ?? "Signed out locally.");
    } finally {
      clearSavedOrgId();
      await onLogout?.();
      navigate("/auth/signin", { replace: true });
    }
  };

  return (
    <aside className="w-50 shrink-0 border-r border-[#e8ecf5] bg-white flex flex-col justify-between sticky top-0 h-screen">
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        <Link to="/" className="shrink-0 block">
          <img src={Logo} className="w-25" alt="cirvo Logo" />
        </Link>

        <button
          type="button"
          className="w-full rounded-xl border border-[#e5e7eb] px-3 py-2.5 flex items-center justify-between hover:bg-[#f8fafc] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#eef2ff] text-[#4f46e5] text-xs font-bold flex items-center justify-center shrink-0">
              {getInitials(orgName)}
            </span>
            <div className="min-w-0 text-left">
              <p className="text-xs font-bold text-text-ink truncate">
                {orgName}
              </p>
              <p className="text-[11px] text-text-sub truncate capitalize">
                {displayRole} · {timezone}
              </p>
            </div>
          </div>
          <ChevronsUpDown className="w-4 h-4 text-text-sub shrink-0" />
        </button>

        <nav className="space-y-4">
          {groups.map((group, groupIdx) => (
            <div key={groupIdx} className="space-y-1">
              {group.title && (
                <p className="px-3 pb-1 text-[11px] font-semibold text-text-ink/80">
                  {group.title}
                </p>
              )}

              {group.items.map((item) => {
                const Icon = ICON_MAP[item.icon];

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-[#eef0ff] text-text-hint"
                          : "text-text-sub hover:bg-[#f8fafc] hover:text-text-ink"
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0 stroke-[1.75]" />
                      <span className="truncate">{item.label}</span>
                    </span>

                    {typeof item.badge === "number" && (
                      <span className="rounded-full bg-[#fff1e6] text-[#c26a1a] px-2 py-0.5 text-[10px] font-semibold shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <div className="p-4 space-y-3 border-t border-[#f1f5f9] bg-white">
        <div className="rounded-xl border border-[#e5e7eb] bg-[#fafafa] p-3 space-y-1">
          <p className="text-[11px] font-semibold text-text-ink flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1e8e3e]" />
            Google Drive connected
          </p>
          <p className="text-[10px] text-text-sub leading-relaxed">
            Recordings upload automatically to Cirvo Recordings / {orgName}.
          </p>
        </div>

        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                avatarColor ? "text-white" : "bg-[#eef0ff] text-[#4f46e5]"
              }`}
              style={avatarColor ? { backgroundColor: avatarColor } : undefined}
            >
              {userInitials}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-text-ink truncate">
                {userName}
              </p>
              <p className="text-[10px] text-text-sub capitalize">
                {displayRole}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogoutClick}
            disabled={logoutMutation.isPending}
            aria-label="Sign out"
            className="p-1.5 rounded-lg text-text-sub hover:bg-[#f1f5f9] hover:text-text-ink disabled:opacity-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}