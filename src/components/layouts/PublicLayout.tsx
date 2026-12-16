import { Outlet } from "react-router-dom";
import LandingNavBar from "../landing/LandingNavBar";
import Footer from "../landing/Footer";

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-bg-primary text-text-ink">
      <LandingNavBar />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}