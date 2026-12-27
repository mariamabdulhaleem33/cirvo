import { useMemo, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Moon, Sun } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import { guestOffice } from "@/features/virtual-office/api";
import Office from "@/features/virtual-office/components/Office";
import OfficeMessage from "@/features/virtual-office/components/OfficeMessage";
import { Action, IconAction } from "@/features/virtual-office/components/parts";
import { apiErrorMessage } from "@/lib/apiError";
import type { ApiErrorShape } from "@/services/apiClient";
import { guestService } from "@/services/officeExtras.service";

const NO_ROOMS: readonly string[] = [];

const statusOf = (error: unknown) => (error as Partial<ApiErrorShape> | null)?.status;

function DisplaySettings({ className = "" }: { className?: string }) {
  const { t, isDark, isRtl, toggleTheme, toggleLanguage } = useSettings();
  return (
    <>
      <IconAction label={t("ع، التبديل إلى العربية", "EN, switch to English")} className={className} onClick={toggleLanguage}>
        <span className="text-xs font-bold">{isRtl ? "EN" : "ع"}</span>
      </IconAction>
      <IconAction
        label={isDark ? t("Use light colors", "استخدام الألوان الفاتحة") : t("Use dark colors", "استخدام الألوان الداكنة")}
        className={className}
        onClick={toggleTheme}
      >
        {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </IconAction>
    </>
  );
}

function Doorstep({ children }: { children: ReactNode }) {
  return (
    <main className="relative h-dvh">
      <div className="absolute end-3 top-3 z-10 flex gap-1">
        <DisplaySettings className="text-white! hover:bg-white/15!" />
      </div>
      {children}
    </main>
  );
}

export default function GuestOfficePage() {
  const { t } = useSettings();
  const linkToken = (useLocation().state as { token?: string } | null)?.token;
  const [left, setLeft] = useState(false);

  const guest = useQuery({
    queryKey: ["guest"],
    queryFn: async () => (await guestService.me()).data,
    enabled: !left,
    gcTime: 0,

    refetchInterval: ({ state }) =>
      state.data?.status === "waiting" && statusOf(state.error) !== 401 ? 5000 : false,
  });
  const visit = guest.data;

  const ticket = useQuery({
    queryKey: ["guest", "world-token", visit?.id],
    queryFn: async () => (await guestService.worldToken()).data,
    enabled: !left && visit?.status === "admitted",
    staleTime: Infinity,
    gcTime: 0,
  });
  const workspaceId = ticket.data?.workspace?.id ?? visit?.room?.workspace_id;
  const chat = visit?.permissions.chat ?? false;
  const api = useMemo(
    () => (ticket.data && workspaceId ? guestOffice(workspaceId, ticket.data, chat) : null),
    [ticket.data, workspaceId, chat],
  );

  const leave = () => {
    setLeft(true);

    guestService.leave().catch(() => undefined);
  };
  const again = linkToken && (
    <Link
      to={`/l/${linkToken}`}
      className="inline-flex min-h-9 items-center rounded-lg bg-[#4f3fe3] px-3 text-xs font-semibold text-white outline-none hover:bg-[#4334c9] focus-visible:ring-2 focus-visible:ring-[#4f3fe3] focus-visible:ring-offset-2"
    >
      {t("Open the link again", "فتح الرابط مرة أخرى")}
    </Link>
  );

  if (left) {
    return (
      <Doorstep>
        <OfficeMessage title={t("You left the office", "خرجت من المكتب")} actions={again}>
          <p>{t("Open your link again to come back.", "افتح الرابط مرة أخرى إذا أردت العودة.")}</p>
        </OfficeMessage>
      </Doorstep>
    );
  }
  if (statusOf(guest.error) === 401) {
    return (
      <Doorstep>
        <OfficeMessage title={t("Your visit has ended", "انتهت زيارتك")} actions={again}>
          <p>{t("Open your guest link again to come back.", "افتح رابط الضيف مرة أخرى إذا أردت العودة.")}</p>
        </OfficeMessage>
      </Doorstep>
    );
  }
  if (!visit) {
    return (
      <Doorstep>
        {guest.isError ? (
          <OfficeMessage
            title={t("Couldn't open your visit", "تعذّر فتح زيارتك")}
            actions={
              <Action tone="solid" onClick={() => void guest.refetch()}>
                {t("Try again", "حاول مرة أخرى")}
              </Action>
            }
          >
            <p>{apiErrorMessage(guest.error, t("Check your connection.", "تحقق من اتصالك بالإنترنت."))}</p>
          </OfficeMessage>
        ) : (
          <OfficeMessage busy title={t("One moment…", "لحظة من فضلك…")} />
        )}
      </Doorstep>
    );
  }

  const leaveAction = <Action onClick={leave}>{t("Leave", "خروج")}</Action>;
  if (visit.status === "waiting") {
    return (
      <Doorstep>
        <OfficeMessage
          busy
          title={t("Waiting for a host to let you in", "في انتظار أن يسمح لك المضيف بالدخول")}
          actions={leaveAction}
        >
          <p>
            {t(
              `${visit.organization.name} knows you are here. The office opens by itself.`,
              `تعرف ${visit.organization.name} أنك هنا، وسيُفتح المكتب تلقائيًا.`,
            )}
          </p>
        </OfficeMessage>
      </Doorstep>
    );
  }
  if (visit.status !== "admitted") {
    return (
      <Doorstep>
        <OfficeMessage title={t("You were not let in", "لم يُسمح لك بالدخول")} actions={leaveAction}>
          <p>{t("If you think this is a mistake, ask the person who invited you.", "إذا كنت ترى أن هذا خطأ، فاسأل من دعاك.")}</p>
        </OfficeMessage>
      </Doorstep>
    );
  }
  if (ticket.isError) {
    const noOffice = statusOf(ticket.error) === 404;
    return (
      <Doorstep>
        <OfficeMessage
          title={noOffice ? t("There is no office yet", "لا يوجد مكتب بعد") : t("Couldn't open the office", "تعذّر فتح المكتب")}
          actions={
            <>
              {leaveAction}
              <Action tone="solid" onClick={() => void ticket.refetch()}>
                {t("Try again", "حاول مرة أخرى")}
              </Action>
            </>
          }
        >
          <p>
            {noOffice
              ? t(`Ask ${visit.organization.name} when it opens.`, `اسأل ${visit.organization.name} متى يُفتح.`)
              : apiErrorMessage(ticket.error, t("Check your connection.", "تحقق من اتصالك بالإنترنت."))}
          </p>
        </OfficeMessage>
      </Doorstep>
    );
  }
  if (!api || !workspaceId) {
    return (
      <Doorstep>
        <OfficeMessage busy title={t("Opening the office…", "جارٍ فتح المكتب…")} />
      </Doorstep>
    );
  }
  return (
    <main className="h-dvh">
      <Office
        key={workspaceId}
        workspaceId={workspaceId}
        orgId={null}
        api={api}
        host={null}
        destination={visit.room?.id ?? null}
        title={
          <>
            <h1 className="truncate text-sm font-bold text-text-ink">{visit.organization.name}</h1>
            <p className="truncate text-xs text-text-sub">
              {t("Guest", "ضيف")}: <bdi>{visit.display_name}</bdi>
            </p>
          </>
        }
        actions={<DisplaySettings />}
        breaksAllowed={false}
        consentNotice
        recordableRooms={NO_ROOMS}
        waitingGuests={0}
        unread={0}
        onLeave={leave}
      />
    </main>
  );
}
