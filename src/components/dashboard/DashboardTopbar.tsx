import { Link } from "react-router-dom";
import { Bell, LogIn, LogOut, Moon, Search } from "lucide-react";
import { DASHBOARD_TOPBAR_BY_ROLE } from "@/constants/dashboard/navigation";
import type { UserRole } from "@/types/auth";
import Btn from "../ui/Btn";

interface DashboardTopbarProps {
  role: UserRole;
}

export default function DashboardTopbar({ role }: DashboardTopbarProps) {
  const config = DASHBOARD_TOPBAR_BY_ROLE[role];

  return (
    <header className="h-16 border-b border-[#e8ecf5] bg-white px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
      <div className="min-w-0">
        <h1 className="text-sm font-bold text-text-ink leading-tight">
          {config.title}
        </h1>
        <p className="text-[11px] text-text-sub">{config.subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {config.showSearch && (
          <div className="relative hidden md:block w-72">
            <Search className="w-4 h-4 text-text-sub absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              placeholder="Search members, sessions..."
              className="w-full h-9 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] pl-9 pr-11 text-xs text-text-ink focus:outline-none focus:border-[#4f46e5] focus:bg-white"
            />
            <kbd className="text-[10px] text-text-sub border border-[#e2e8f0] bg-white rounded px-1.5 py-0.5 absolute right-2 top-1/2 -translate-y-1/2">
              ⌘K
            </kbd>
          </div>
        )}

        {config.sessionChip && (
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium ${
              config.sessionChip.variant === "warning"
                ? "bg-[#fff7ed] text-[#c26a1a]"
                : "bg-[#eef0ff] text-[#4f46e5]"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                config.sessionChip.variant === "warning"
                  ? "bg-[#f59e0b]"
                  : "bg-[#4f46e5]"
              }`}
            />
            {config.sessionChip.label}
          </span>
        )}

        <Link
          to={config.enterOfficeTo}
          className=" shrink-0"
        >
          <Btn type="main" label="Enter office" ico={<LogOut className="w-4 h-4"/>} />
        </Link>

        <button
          type="button"
          aria-label="Toggle theme"
          className="w-9 h-9 rounded-lg border border-[#e2e8f0] flex items-center justify-center text-text-sub hover:text-text-ink cursor-pointer shrink-0"
        >
          <Moon className="w-4 h-4" />
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="relative w-9 h-9 rounded-lg border border-[#e2e8f0] flex items-center justify-center text-text-sub hover:text-text-ink cursor-pointer shrink-0"
        >
          <Bell className="w-4 h-4" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444] absolute top-2 right-2" />
        </button>

        <div className="flex items-center gap-2 pl-2 border-l border-[#e8ecf5]">
          <span className="w-8 h-8 rounded-full bg-[#eef0ff] text-[#4f46e5] text-xs font-bold flex items-center justify-center shrink-0">
            SA
          </span>
          <div className="hidden sm:block leading-tight">
            <p className="text-xs font-semibold text-text-ink">Sara Al-Amri</p>
            <p className="text-[10px] text-text-sub capitalize">{role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
