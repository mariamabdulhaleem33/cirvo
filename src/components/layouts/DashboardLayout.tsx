import { Outlet } from "react-router-dom";

export default function DashboardLayout({role}: {role: string} ) {
  return (
    <div className="flex min-h-screen">
        <div>sidebar {role}</div>
        <Outlet/>
    </div>
  )}