import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardTopbar from "@/components/dashboard/DashboardTopbar";
// import { clearAuthSession } from "@/lib/auth";
import type { UserRole } from "@/types/auth";

interface DashboardLayoutProps {
  role: UserRole;
}

export default function DashboardLayout({ role }: DashboardLayoutProps) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    // clearAuthSession();
    navigate("/auth/signin", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] dark:bg-bg-primary text-text-ink">
      <DashboardSidebar
        role={role}
        onLogout={handleLogout}
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopbar
          role={role}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-360 w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
