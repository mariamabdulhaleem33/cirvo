import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PencilRuler } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import { hostControls, memberOffice } from "@/features/virtual-office/api";
import Office from "@/features/virtual-office/components/Office";
import OfficeMessage from "@/features/virtual-office/components/OfficeMessage";
import { Action } from "@/features/virtual-office/components/parts";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { useGuestsQuery, useUnreadMessagesCountQuery } from "@/hooks/queries/useOrgQueries";
import { apiErrorMessage } from "@/lib/apiError";
import { getRoleHomeRoute } from "@/lib/auth";
import { orgsService } from "@/services/directory.service";
import { scheduledSessionsService } from "@/services/scheduling.service";
import { workspacesService } from "@/services/workspaces.service";
import type { ApiWorkspace } from "@/types/api";
import { toast } from "@/features/virtual-office/lib/toast";

const LAST_OFFICE_KEY = "cirvo_office_workspace";

const LINK =
  "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#dce3ef] px-3 text-xs font-semibold text-text-ink outline-none hover:bg-[#f1f5f9] focus-visible:ring-2 focus-visible:ring-[#4f3fe3] dark:border-white/15 dark:hover:bg-white/10";

interface Place {
  workspaceId: string;
  roomId?: string | null;
}

async function placeOfSession(orgId: string, sessionId: string): Promise<Place | null> {
  const session = (await scheduledSessionsService.get(orgId, sessionId)).data;
  const roomId = session.room?.id;
  if (!roomId) return null;
  const offices = (await workspacesService.list(orgId)).data;
  for (const { id } of offices) {
    const { rooms } = (await workspacesService.get(orgId, id)).data;
    if (rooms?.some((room) => room.id === roomId)) return { workspaceId: id, roomId };
  }
  return null;
}

interface VirtualOfficeProps {
  role: "admin" | "mentor" | "student";
}

export default function VirtualOffice({ role }: VirtualOfficeProps) {
  const { t } = useSettings();
  const navigate = useNavigate();
  const orgId = useCurrentUserQuery().data?.activeMembership?.organization.id ?? null;
  const link = useLocation().state as Partial<Place> | null;
  const [params, setParams] = useSearchParams();
  const sessionId = params.get("session");
  const [chosen, setChosen] = useState<Place | null>(null);

  const calendar = params.get("calendar");
  useEffect(() => {
    if (!calendar) return;
    const id = "calendar-result";
    if (calendar === "connected") {
      toast.success(
        t(
          "Google Calendar is connected. Your sessions appear there in a minute.",
          "تم ربط تقويم Google. ستظهر جلساتك فيه خلال دقيقة.",
        ),
        { id },
      );
    } else {
      toast.error(t("Google Calendar was not connected.", "لم يتم ربط تقويم Google."), { id });
    }
    setParams({}, { replace: true });
  }, [calendar, setParams, t]);

  const offices = useQuery({
    queryKey: ["workspaces", orgId],
    queryFn: () => workspacesService.list(orgId!),
    enabled: !!orgId,
  });
  const session = useQuery({
    queryKey: ["session-place", orgId, sessionId],
    queryFn: () => placeOfSession(orgId!, sessionId!),
    enabled: !!orgId && !!sessionId,
  });

  const leave = () => navigate(getRoleHomeRoute(role));

  if (offices.isError) {
    return (
      <OfficeMessage
        title={t("Couldn't load your offices", "تعذّر تحميل المكاتب")}
        actions={
          <>
            <Action onClick={leave}>{t("Leave", "خروج")}</Action>
            <Action tone="solid" onClick={() => void offices.refetch()}>
              {t("Try again", "حاول مرة أخرى")}
            </Action>
          </>
        }
      >
        <p>{apiErrorMessage(offices.error, t("Check your connection.", "تحقق من اتصالك بالإنترنت."))}</p>
      </OfficeMessage>
    );
  }
  if (!orgId || offices.isPending || (sessionId && session.isPending)) {
    return <OfficeMessage busy title={t("Opening the office…", "جارٍ فتح المكتب…")} />;
  }

  const list = offices.data.data;
  if (list.length === 0) {
    return (
      <OfficeMessage
        title={t("There is no office yet", "لا يوجد مكتب بعد")}
        actions={
          role === "admin" ? (
            <Link to="/admin/workspaces" className={LINK}>
              {t("Create an office", "إنشاء مكتب")}
            </Link>
          ) : (
            <Action onClick={leave}>{t("Back to home", "العودة إلى الرئيسية")}</Action>
          )
        }
      >
        <p>
          {role === "admin"
            ? t("Create one, then draw its rooms and furniture.", "أنشئ مكتبًا ثم ارسم غرفه وأثاثه.")
            : t("Ask an admin of your organization to create one.", "اطلب من مسؤول مؤسستك إنشاء مكتب.")}
        </p>
      </OfficeMessage>
    );
  }

  const wanted =
    chosen ??
    (link?.workspaceId ? (link as Place) : null) ??
    session.data ??
    { workspaceId: params.get("ws") ?? localStorage.getItem(LAST_OFFICE_KEY) ?? "" };
  const office = list.find(({ id }) => id === wanted.workspaceId) ?? list[0];
  const destination = office.id === wanted.workspaceId ? (wanted.roomId ?? null) : null;

  return (
    <MemberOffice
      key={office.id}
      orgId={orgId}
      role={role}
      office={office}
      offices={list}
      destination={destination}
      onOffice={(workspaceId) => setChosen({ workspaceId })}
      onLeave={leave}
    />
  );
}

interface MemberOfficeProps extends VirtualOfficeProps {
  orgId: string;
  office: ApiWorkspace;
  offices: ApiWorkspace[];
  destination: string | null;
  onOffice: (workspaceId: string) => void;
  onLeave: () => void;
}

function MemberOffice({ orgId, role, office, offices, destination, onOffice, onLeave }: MemberOfficeProps) {
  const { t } = useSettings();
  const isHost = role !== "student";
  const client = useQueryClient();
  const api = useMemo(() => memberOffice(client, orgId, office.id), [client, orgId, office.id]);
  const host = useMemo(() => (isHost ? hostControls(orgId, office.id) : null), [isHost, orgId, office.id]);
  useEffect(() => localStorage.setItem(LAST_OFFICE_KEY, office.id), [office.id]);

  const rules = useQuery({
    queryKey: ["org", orgId],
    queryFn: () => orgsService.get(orgId),
  }).data?.data.rules;
  const rooms = useQuery({
    queryKey: ["workspace", orgId, office.id],
    queryFn: () => workspacesService.get(orgId, office.id),
    enabled: isHost,
  }).data?.data.rooms;
  const guests = useGuestsQuery(isHost).data?.data;
  const unread = useUnreadMessagesCountQuery().data;

  return (
    <Office
      workspaceId={office.id}
      orgId={orgId}
      api={api}
      host={host}
      destination={destination}
      title={
        offices.length > 1 ? (
          <select
            aria-label={t("Office", "المكتب")}
            value={office.id}
            onChange={(event) => onOffice(event.target.value)}
            className="h-9 w-full rounded-lg border border-[#dce3ef] bg-white px-2 text-sm font-bold text-text-ink outline-none focus-visible:ring-2 focus-visible:ring-[#4f3fe3] dark:border-white/15 dark:bg-[#151b36]"
          >
            {offices.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        ) : (
          <h1 className="truncate text-sm font-bold text-text-ink">{office.name}</h1>
        )
      }
      actions={
        role === "admin" && (
          <Link to={`/admin/workspaces/${office.id}/layout`} className={LINK} aria-label={t("Edit the map", "تعديل الخريطة")}>
            <PencilRuler className="size-4" />
            <span className="hidden lg:inline">{t("Edit the map", "تعديل الخريطة")}</span>
          </Link>
        )
      }
      breaksAllowed={rules?.breaks_allowed ?? false}
      consentNotice={rules?.recording_consent_notice ?? true}
      recordableRooms={(rooms ?? []).filter((room) => room.recording_allowed).map((room) => room.id)}
      waitingGuests={guests?.length ?? 0}
      unread={unread ?? 0}
      onLeave={onLeave}
    />
  );
}
