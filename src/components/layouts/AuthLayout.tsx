import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen">
        <div>left side</div>
        <Outlet/>
    </div>
  )}