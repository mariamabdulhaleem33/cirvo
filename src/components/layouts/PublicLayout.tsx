import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import LandingNavBar from "../landing/LandingNavBar";
import Footer from "../landing/Footer";
import { useSitePageQuery } from "@/hooks/queries/useSiteQueries";
import type { SitePage } from "@/types/site";

/** Route → public website page (used for the document title). */
const SITE_PAGE_BY_PATH: Record<string, SitePage> = {
  "/": "home",
  "/features": "features",
  "/about": "about",
  "/pricing": "pricing",
  "/security": "security",
  "/security/contact": "contact",
  "/help": "help",
};

export default function PublicLayout() {
  const { pathname } = useLocation();
  const { data } = useSitePageQuery(SITE_PAGE_BY_PATH[pathname] ?? "home");

  useEffect(() => {
    const title = data?.content?.title;
    if (typeof title === "string" && title.trim()) {
      document.title = `${title} — Cirvo`;
    }
  }, [data]);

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