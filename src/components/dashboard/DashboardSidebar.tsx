import { Link, NavLink } from "react-router-dom";
import {
  DASHBOARD_NAV_BY_ROLE,
  ICON_MAP,
} from "@/constants/dashboard/navigation";
import type { UserRole } from "@/types/auth";
import Logo from "@/assets/images/Logo.png";
import { ChevronsUpDown, LogOut } from "lucide-react";

interface DashboardSidebarProps {
  role: UserRole;
  onLogout: () => void;
}

export default function DashboardSidebar({
  role,
  onLogout,
}: DashboardSidebarProps) {
  const groups = DASHBOARD_NAV_BY_ROLE[role] ?? [];

  return (
    <aside className="w-64 shrink-0 border-r border-[#e8ecf5] bg-white flex flex-col justify-between sticky top-0 h-screen">
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        <Link to="/" className="shrink-0">
          <img src={Logo} className="w-25" alt="cirvo Logo" />
        </Link>

        <button
          type="button"
          className="w-full rounded-xl border border-[#e5e7eb] px-3 py-2.5 flex items-center justify-between hover:bg-[#f8fafc] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#eef2ff] text-[#4f46e5] text-xs font-bold flex items-center justify-center shrink-0">
              M
            </span>
            <div className="min-w-0 text-left">
              <p className="text-xs font-bold text-text-ink truncate">
                Mentorship HQ
              </p>
              <p className="text-[11px] text-text-sub truncate capitalize">
                {role} · Asia/Riyadh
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
            Recordings upload automatically to Cirvo Recordings / Mentorship HQ.
          </p>
        </div>

        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[#eef0ff] text-[#4f46e5] text-xs font-bold flex items-center justify-center shrink-0">
              SA
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-text-ink truncate">
                Sara Al-Amri
              </p>
              <p className="text-[10px] text-text-sub capitalize">{role}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            className="p-1.5 rounded-lg text-text-sub hover:bg-[#f1f5f9] hover:text-text-ink cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}