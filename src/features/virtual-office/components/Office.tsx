import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DoorClosed, MousePointerClick, X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSettings } from "@/context/useSettings";
import { apiErrorMessage } from "@/lib/apiError";
import { conversationsService } from "@/services/messaging.service";
import type { HostApi, OfficeApi } from "../api";
import { OfficeSession } from "../session";
import { toast } from "../lib/toast";
import AvatarDialog from "./AvatarDialog";
import CalendarDialog from "./CalendarDialog";
import { GuestChatPanel, MemberChatPanel } from "./ChatPanel";
import ControlBar, { type PanelName } from "./ControlBar";
import { MeetingStage, MeetingStrip } from "./MeetingView";
import { OfficeContext, useMeeting, useOffice, useOfficeText, useWorld } from "./office-context";
import OfficeCanvas from "./OfficeCanvas";
import OfficeMessage from "./OfficeMessage";
import OfficeNotices, { RecordingNotice } from "./OfficeNotices";
import { Action, IconAction } from "./parts";
import PeoplePanel, { PersonRow } from "./PeoplePanel";
import RecordDialog from "./RecordDialog";
import RoomsPanel from "./RoomsPanel";
import { useMeetingNotices } from "./use-meeting-notices";

const HINT_KEY = "cirvo-office-hint";

interface OfficeFrameProps {

  title: ReactNode;

  actions?: ReactNode;
  breaksAllowed: boolean;

  consentNotice: boolean;

  recordableRooms: readonly string[];
  waitingGuests: number;
  unread: number;
  onLeave: () => void;
}

interface OfficeProps extends OfficeFrameProps {
  workspaceId: string;

  orgId: string | null;
  api: OfficeApi;

  host: HostApi | null;

  destination: string | null;
}

export default function Office({ workspaceId, orgId, api, host, destination, ...frame }: OfficeProps) {
  const [session] = useState(() => new OfficeSession(workspaceId, api, destination));
  useEffect(() => {
    session.open();
    return () => session.close();
  }, [session]);
  const context = useMemo(
    () => ({ session, api, host, workspaceId, orgId }),
    [session, api, host, workspaceId, orgId],
  );
  return (
    <OfficeContext value={context}>
      <ClosedDestination roomId={destination} />
      <OfficeFrame {...frame} />
    </OfficeContext>
  );
}

function ClosedDestination({ roomId }: { roomId: string | null }) {
  const { t } = useSettings();
  const name = useWorld().rooms.find((room) => room.id === roomId && !room.canEnter)?.name;
  const told = useRef(false);
  useEffect(() => {
    if (!name || told.current) return;
    told.current = true;
    toast.info(
      t(
        `“${name}” is not open to you. Ask an admin to let you in.`,
        `«${name}» غير مفتوحة لك. اطلب من أحد المسؤولين السماح لك بدخولها.`,
      ),
    );
  }, [name, t]);
  return null;
}

function PlaceLine() {
  const { t } = useSettings();
  const text = useOfficeText();
  const { people, rooms, roomId, map, phase } = useWorld();
  const meeting = useMeeting();

  if (!map || phase === "connecting" || phase === "ended") return <span className="flex-1" />;
  const place = rooms.find((room) => room.id === roomId)?.name ?? text.openArea;
  const near = meeting.people.length - 1;

  const inside =
    phase === "alone" ? near + 1 : people.filter((person) => person.roomId === roomId).length;
  const voice =
    meeting.phase === "live"
      ? roomId !== null
        ? inside > 1
          ? t(`${text.people(inside)} here`, `${text.people(inside)} هنا`)
          : t("Only you here", "أنت وحدك هنا")
        : near > 0
          ? t(`${text.people(near)} can hear you`, `يسمعك ${text.people(near)}`)
          : t("Nobody is close enough to hear you", "لا أحد قريب بما يكفي ليسمعك")
      : meeting.phase === "failed" || meeting.phase === "off"
        ? phase === "alone" && roomId === null
          ? t("Enter a room to talk", "ادخل غرفة لتتحدث")
          : t("No voice", "بدون صوت")
        : t("Connecting voice…", "جارٍ توصيل الصوت…");
  return (
    <p aria-live="polite" className="min-w-0 flex-1 truncate text-xs text-text-sub">
      <bdi className="font-bold text-text-ink">{place}</bdi>
      <span className="mx-1.5" aria-hidden="true">
        ·
      </span>
      {voice}
    </p>
  );
}

function Doorway({ onLeave }: { onLeave: () => void }) {
  const { t } = useSettings();
  const { world } = useOffice().session;
  const { phase, end, map, unreachable } = useWorld();
  const leave = <Action onClick={onLeave}>{t("Leave", "خروج")}</Action>;

  if (phase === "ended" && end) {
    const texts = {
      "other-tab": [
        t("The office is open in another tab", "المكتب مفتوح في تبويب آخر"),
        t("You can be in the office from one tab at a time.", "يمكنك التواجد في المكتب من تبويب واحد فقط."),
        t("Use it here", "استخدامه هنا"),
      ],
      full: [
        t("The office is full", "المكتب ممتلئ"),
        t("Someone has to leave before you can come in.", "يجب أن يغادر أحدهم قبل أن تتمكن من الدخول."),
        t("Try again", "حاول مرة أخرى"),
      ],
      unavailable: [
        t("This office is not available", "هذا المكتب غير متاح"),
        t("It may have been deleted.", "ربما تم حذفه."),
        t("Try again", "حاول مرة أخرى"),
      ],
      refused: [
        t("You can't enter this office", "لا يمكنك دخول هذا المكتب"),
        t("Your access may have ended. Ask an admin.", "ربما انتهت صلاحية دخولك. اسأل أحد المسؤولين."),
        t("Try again", "حاول مرة أخرى"),
      ],
    }[end.reason];
    return (
      <OfficeMessage
        title={texts[0]}
        actions={
          <>
            {leave}
            <Action tone="solid" onClick={() => world.connect()}>
              {texts[2]}
            </Action>
          </>
        }
      >
        <p>{end.message ?? texts[1]}</p>
      </OfficeMessage>
    );
  }
  if (map && phase !== "connecting") return null;
  if (!unreachable) {
    return (
      <OfficeMessage busy title={t("Opening the office…", "جارٍ فتح المكتب…")}>
        <p>{t("This takes a few seconds.", "يستغرق هذا بضع ثوانٍ.")}</p>
      </OfficeMessage>
    );
  }
  return (
    <OfficeMessage
      title={t("The office server is not answering", "خادم المكتب لا يستجيب")}
      actions={
        <>
          {leave}
          <Action tone="solid" onClick={world.retryNow}>
            {t("Try now", "حاول الآن")}
          </Action>
        </>
      }
    >
      <p>{t("We keep trying in the background.", "نواصل المحاولة في الخلفية.")}</p>
      <p>
        {t(
          "If it stays like this, tell your admin: the server may be down, or it may not accept connections from this address:",
          "إذا استمر الأمر فأخبر المسؤول: قد يكون الخادم متوقفًا، أو لا يقبل الاتصال من هذا العنوان:",
        )}{" "}
        <bdi dir="ltr" className="font-mono text-xs">
          {window.location.origin}
        </bdi>
      </p>
    </OfficeMessage>
  );
}

function WalkingHint() {
  const { t } = useSettings();
  const { phase } = useWorld();
  const [shown, setShown] = useState(() => localStorage.getItem(HINT_KEY) === null);
  if (!shown) return null;
  return (
    <p className="absolute start-4 bottom-4 me-17 hidden items-center gap-2 rounded-xl bg-[#0b0e23]/80 py-1 ps-3 pe-1 text-xs font-medium text-white md:flex">
      <MousePointerClick className="size-4 shrink-0" />
      {phase === "alone"
        ? t(
            "Click the floor or use the arrow keys to walk. Enter a room to talk.",
            "اضغط على الأرض أو استخدم الأسهم للمشي. ادخل غرفة لتتحدث.",
          )
        : t(
            "Click the floor or use the arrow keys to walk. Come close to someone to talk.",
            "اضغط على الأرض أو استخدم الأسهم للمشي. اقترب من شخص لتتحدث معه.",
          )}
      <button
        type="button"
        aria-label={t("Hide this tip", "إخفاء النصيحة")}
        onClick={() => {
          localStorage.setItem(HINT_KEY, "seen");
          setShown(false);
        }}
        className="inline-flex size-7 items-center justify-center rounded-lg cursor-pointer outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white"
      >
        <X className="size-4" />
      </button>
    </p>
  );
}

function OfficeFrame({
  title,
  actions,
  breaksAllowed,
  consentNotice,
  recordableRooms,
  waitingGuests,
  unread,
  onLeave,
}: OfficeFrameProps) {
  const { t } = useSettings();
  const client = useQueryClient();
  const { orgId } = useOffice();
  const world = useWorld();
  const meeting = useMeeting();
  useMeetingNotices();

  const [panel, setPanel] = useState<PanelName | null>(null);
  const [dialog, setDialog] = useState<"avatar" | "calendar" | "record" | null>(null);
  const [conversation, setConversation] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const live = meeting.phase === "live" || meeting.phase === "reconnecting";
  const sharing = meeting.people.some((person) => !person.local && person.screen);
  const [choice, setChoice] = useState<{ view: "map" | "meeting"; roomId: string | null; sharing: boolean } | null>(null);
  const holds =
    choice !== null && choice.roomId === world.roomId && (choice.view === "meeting" || choice.sharing === sharing);
  const view = !live ? "map" : holds ? choice.view : sharing ? "meeting" : "map";
  const setView = (next: "map" | "meeting") => setChoice({ view: next, roomId: world.roomId, sharing });

  const message = useMutation({
    mutationFn: (membershipId: string) => conversationsService.create(orgId!, membershipId),
    onSuccess: ({ data }) => {
      void client.invalidateQueries({ queryKey: ["conversations"] });
      setConversation(data.id);
      setPanel("chat");
      setSelected(null);
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t("Couldn't open the conversation.", "تعذّر فتح المحادثة."))),
  });

  const showWalk = () => {
    if (window.matchMedia("(width < 40rem)").matches) setPanel(null);
  };
  const onMessage = orgId ? (membershipId: string) => message.mutate(membershipId) : undefined;

  const outside = !world.map || world.phase === "connecting" || world.phase === "ended";
  const person = world.people.find(({ id }) => id === selected);
  const panelTitle = {
    people: t("People", "الأشخاص"),
    rooms: t("Rooms", "الغرف"),
    chat: t("Chat", "الدردشة"),
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-white dark:bg-bg-secondary">
      <header className="flex min-h-12 shrink-0 items-center gap-3 border-b border-[#e8ecf5] px-3 py-1.5 sm:px-4 dark:border-white/10">
        <div className="min-w-0 max-w-[45%] shrink-0">{title}</div>
        <PlaceLine />
        {world.phase === "alone" && (
          <span className="shrink-0 rounded-full bg-[#fff1d6] px-2.5 py-1 text-xs font-bold text-[#5c3a00]">
            {t("Map not live", "الخريطة غير مباشرة")}
          </span>
        )}
        {meeting.recording && (
          <span
            role="status"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#b91c1c] px-2.5 py-1 text-xs font-bold text-white"
          >
            <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-white motion-reduce:animate-none" />
            {t("Recording", "جارٍ التسجيل")}
          </span>
        )}
        {actions}
        <Action icon={<DoorClosed className="size-4" />} onClick={onLeave} aria-label={t("Leave the office", "خروج من المكتب")}>
          <span className="hidden sm:inline">{t("Leave", "خروج")}</span>
        </Action>
      </header>

      <div className="relative flex min-h-0 flex-1">
        <div className="relative min-w-0 flex-1 overflow-hidden bg-[#12153a]">
          <div className="absolute inset-0" inert={outside || view === "meeting"}>
            <OfficeCanvas hidden={outside || view === "meeting"} onPerson={setSelected} />
            {!person && <WalkingHint />}
          </div>
          {!outside && view === "meeting" && <MeetingStage />}
          {!outside && (
            <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center gap-2 p-3">
              <OfficeNotices
                waitingGuests={panel === "people" ? 0 : waitingGuests}
                onGuests={() => setPanel("people")}
                onWatch={view === "map" ? () => setView("meeting") : null}
              />
              {view === "map" && <MeetingStrip />}
            </div>
          )}
          {!outside && person && view === "map" && (
            <div
              role="group"
              aria-label={person.name}
              className="absolute start-3 end-17 bottom-4 flex max-w-xs items-center gap-1 rounded-2xl bg-white p-2.5 shadow-xl sm:inset-x-3 sm:mx-auto dark:bg-[#151b36]"
            >
              <div className="min-w-0 flex-1">
                <PersonRow person={person} onMessage={onMessage} />
              </div>
              <IconAction label={t("Close", "إغلاق")} onClick={() => setSelected(null)}>
                <X className="size-4" />
              </IconAction>
            </div>
          )}
          {!outside && consentNotice && <RecordingNotice />}
          {outside && (
            <div className="absolute inset-0">
              <Doorway onLeave={onLeave} />
            </div>
          )}
        </div>

        {!outside && panel && (
          <aside
            aria-label={panelTitle[panel]}
            onKeyDown={(event) => event.key === "Escape" && setPanel(null)}
            className="absolute inset-0 z-20 flex flex-col bg-white sm:relative sm:inset-auto sm:w-80 sm:shrink-0 sm:border-s sm:border-[#e8ecf5] dark:bg-bg-secondary dark:sm:border-white/10"
          >
            <div className="flex shrink-0 items-center justify-between gap-2 py-2 ps-4 pe-2">
              <h2 className="text-sm font-bold text-text-ink">{panelTitle[panel]}</h2>
              <IconAction label={t("Close", "إغلاق")} onClick={() => setPanel(null)}>
                <X className="size-4.5" />
              </IconAction>
            </div>
            {panel === "chat" ? (
              <div className="flex min-h-0 flex-1 flex-col">
                {orgId ? (
                  <MemberChatPanel conversationId={conversation} onConversation={setConversation} />
                ) : (
                  <GuestChatPanel />
                )}
              </div>
            ) : (
              <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
                {panel === "people" ? (
                  <PeoplePanel onWalk={showWalk} onMessage={onMessage} />
                ) : (
                  <RoomsPanel onWalk={showWalk} />
                )}
              </div>
            )}
          </aside>
        )}
      </div>

      {!outside && (
        <ControlBar
          view={view}
          onView={setView}
          panel={panel}
          onPanel={setPanel}
          waitingGuests={waitingGuests}
          unread={unread}
          breaksAllowed={breaksAllowed}
          recordingAllowed={world.roomId !== null && recordableRooms.includes(world.roomId)}
          onRecord={() => setDialog("record")}
          onAvatar={() => setDialog("avatar")}
          onCalendar={() => setDialog("calendar")}
        />
      )}

      {dialog === "avatar" && <AvatarDialog onClose={() => setDialog(null)} />}
      {dialog === "calendar" && <CalendarDialog onClose={() => setDialog(null)} />}
      {dialog === "record" && <RecordDialog onClose={() => setDialog(null)} />}
    </div>
  );
}
