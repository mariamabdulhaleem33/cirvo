import { Outlet } from "react-router-dom";
import ArtPanel from "../auth/ArtPanel";

export default function AuthLayout() {
  return (
    <div className="flex flex-col lg:flex-row min-h-screen w-full overflow-x-hidden bg-bg-primary">
      <div className="hidden lg:flex lg:w-1/3 shrink-0">
        <ArtPanel />
      </div>
      <main className="flex flex-1 min-w-0 justify-center lg:justify-start">
        <Outlet />
      </main>
    </div>
  );
}