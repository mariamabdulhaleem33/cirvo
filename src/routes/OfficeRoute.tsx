import { lazy, Suspense } from "react";
import { useSettings } from "@/context/useSettings";
import OfficeMessage from "@/features/virtual-office/components/OfficeMessage";

const VirtualOffice = lazy(() => import("@/pages/dashboard/VirtualOffice"));
const LayoutPage = lazy(() => import("@/features/virtual-office/editor/LayoutPage"));
const GuestOfficePage = lazy(() => import("@/pages/links/GuestOfficePage"));

interface OfficeRouteProps {
  role: "admin" | "mentor" | "student";
}

export default function OfficeRoute({ role }: OfficeRouteProps) {
  const { t } = useSettings();
  return (
    <Suspense fallback={<OfficeMessage busy title={t("Opening the office…", "جارٍ فتح المكتب…")} />}>
      <VirtualOffice role={role} />
    </Suspense>
  );
}

export function GuestOfficeRoute() {
  const { t } = useSettings();
  return (
    <Suspense
      fallback={
        <div className="h-dvh">
          <OfficeMessage busy title={t("Opening the office…", "جارٍ فتح المكتب…")} />
        </div>
      }
    >
      <GuestOfficePage />
    </Suspense>
  );
}

export function OfficeLayoutRoute() {
  const { t } = useSettings();
  return (
    <Suspense fallback={<OfficeMessage busy title={t("Opening the plan…", "جارٍ فتح المخطط…")} />}>
      <LayoutPage />
    </Suspense>
  );
}
