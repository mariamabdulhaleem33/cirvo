import { Outlet } from "react-router-dom";
import ArtPanel from "../auth/ArtPanel";

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen">
        <ArtPanel/>
        <Outlet/>
    </div>
  )}