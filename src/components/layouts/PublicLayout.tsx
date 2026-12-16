import { Outlet } from "react-router-dom";
import LandingNavBar from "../landing/LandingNavBar";

export default function PublicLayout() {
  return (
    <div>
      <LandingNavBar />
      <Outlet />
    </div>
  );
}
