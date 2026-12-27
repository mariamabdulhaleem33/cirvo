import { useEffect, useState, type ReactNode } from "react";
import { Camera, CameraOff, DoorOpen, Hand, LayoutGrid, Map as MapIcon, MessageSquare, Mic, MicOff, MonitorUp, Users } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import { apiErrorMessage } from "@/lib/apiError";
import type { MediaSource } from "../media/MeetingClient";
import { toast } from "../lib/toast";
import { useMeeting, useOffice, useWorld } from "./office-context";
import { Control } from "./controls/Control";
import { MeMenu } from "./controls/MeMenu";
import { DeviceMenu } from "./controls/DeviceMenu";
import { FOCUS, canShareScreens } from "./controls/constants";
import { HostMenu } from "./controls/HostMenu";

export type PanelName = "people" | "rooms" | "chat";

interface ControlBarProps {
  view: "map" | "meeting";
  onView: (view: "map" | "meeting") => void;
  panel: PanelName | null;
  onPanel: (panel: PanelName | null) => void;
  waitingGuests: number;
  unread: number;
  breaksAllowed: boolean;
  recordingAllowed: boolean;
  onRecord: () => void;
  onAvatar: () => void;
  onCalendar: () => void;
}

export default function ControlBar({
  view,
  onView,
  panel,
  onPanel,
  waitingGuests,
  unread,
  breaksAllowed,
  recordingAllowed,
  onRecord,
  onAvatar,
  onCalendar,
}: ControlBarProps) {
  const { t } = useSettings();
  const { session, api } = useOffice();
  const world = useWorld();
  const meeting = useMeeting();
  const [movingHand, setMovingHand] = useState(false);

  const inRoom = world.roomId !== null;
  const live = meeting.phase === "live" || meeting.phase === "reconnecting";
  const me = meeting.people.find((person) => person.local);
  const handUp = me?.hand != null;

  const waiting =
    meeting.phase === "failed"
      ? t("Voice is not available right now.", "الصوت غير متاح الآن.")
      : meeting.phase === "off"
        ? inRoom
          ? t("You left this room's conversation.", "غادرت محادثة هذه الغرفة.")
          : world.phase === "alone"
            ? t("Voice works inside rooms for now. Walk into one first.", "يعمل الصوت داخل الغرف حاليًا. ادخل غرفة أولًا.")
            : t("Enter the office first.", "ادخل المكتب أولًا.")
        : t("Voice is still connecting.", "جارٍ توصيل الصوت.");

  const blockedBy = (source: MediaSource): string | null => {
    if (meeting.on[source]) return null;
    if (!live) return source === "microphone" && meeting.phase === "connecting" ? null : waiting;
    if (meeting.allowed[source]) return null;
    if (source === "microphone") {
      return meeting.muteAll
        ? t("The host has muted everyone.", "المضيف كتم الجميع.")
        : t("You may not speak in this room.", "غير مسموح لك بالتحدث في هذه الغرفة.");
    }
    if (!inRoom) {
      return source === "camera"
        ? t("Cameras work inside rooms. Walk into one first.", "الكاميرا تعمل داخل الغرف. ادخل غرفة أولًا.")
        : t("Screens are shared inside rooms. Walk into one first.", "مشاركة الشاشة داخل الغرف. ادخل غرفة أولًا.");
    }
    return source === "camera"
      ? t("Cameras are off in this room.", "الكاميرا غير مسموحة في هذه الغرفة.")
      : t("Only hosts can share. Raise your hand to ask.", "المشاركة للمضيفين فقط. ارفع يدك لتطلبها.");
  };

  const toggle = (source: MediaSource) => void session.meeting.toggle(source);

  const toggleHand = async () => {
    if (world.roomId === null || movingHand) return;
    setMovingHand(true);
    try {
      await api.raiseHand(world.roomId, !handUp);
    } catch (error) {
      toast.error(apiErrorMessage(error, t("Couldn't change your hand.", "تعذّر تغيير حالة يدك.")));
    } finally {
      setMovingHand(false);
    }
  };
  const handBlocked = !inRoom
    ? t("Raise your hand inside a room.", "ارفع يدك داخل غرفة.")
    : live
      ? null
      : waiting;

  const switchView = () => onView(view === "map" ? "meeting" : "map");

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.altKey) return;
      const typing = event.target instanceof Element && event.target.closest("input, textarea, select, [role='menu'], [role='dialog']");
      let run: (() => void) | null = null;
      if (event.ctrlKey && event.shiftKey && event.code === "KeyA" && !blockedBy("microphone")) run = () => toggle("microphone");
      if (event.ctrlKey && event.shiftKey && event.code === "KeyV" && !blockedBy("camera")) run = () => toggle("camera");
      if (!event.ctrlKey && !typing && event.code === "KeyG" && live) run = switchView;
      if (!event.ctrlKey && !typing && event.code === "KeyH" && !handBlocked) run = () => void toggleHand();
      if (!run) return;
      event.preventDefault();
      run();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  });

  const panelButton = (name: PanelName, icon: ReactNode, label: string, badge?: number) => (
    <Control
      icon={icon}
      label={badge ? `${label} (${badge})` : label}
      short={label}
      state={panel === name ? "on" : "neutral"}
      pressed={panel === name}
      badge={badge}
      named
      onClick={() => onPanel(panel === name ? null : name)}
    />
  );

  return (

    <div className="@container shrink-0 border-t border-[#e8ecf5] bg-white dark:border-white/10 dark:bg-bg-secondary">
      <div
        role="group"
        aria-label={t("Office controls", "أدوات المكتب")}
        className="flex flex-wrap items-center justify-between gap-x-1 px-2 py-1.5 @lg:px-4 @4xl:flex-nowrap @4xl:gap-x-2"
      >
        <MeMenu breaksAllowed={breaksAllowed} onAvatar={onAvatar} onCalendar={onCalendar} />

        <div className="order-first -m-1 flex w-[calc(100%+0.5rem)] items-center justify-center-safe gap-0.5 overflow-x-auto p-1 @lg:gap-1.5 @4xl:order-none @4xl:m-0 @4xl:w-auto @4xl:overflow-visible @4xl:p-0">
          <Control
            icon={meeting.on.microphone ? <Mic className="size-5" /> : <MicOff className="size-5" />}
            label={meeting.on.microphone ? t("Turn off the mic", "إغلاق الميكروفون") : t("Turn on the mic", "فتح الميكروفون")}
            short={t("Mic", "الميكروفون")}
            state={meeting.on.microphone ? "on" : "off"}
            pressed={meeting.on.microphone}
            blocked={blockedBy("microphone")}
            busy={meeting.busy.microphone}
            onClick={() => toggle("microphone")}
          />
          <DeviceMenu kinds={["audioinput", "audiooutput"]} label={t("Choose microphone and speaker", "اختيار الميكروفون والسماعة")} />
          <Control
            icon={meeting.on.camera ? <Camera className="size-5" /> : <CameraOff className="size-5" />}
            label={meeting.on.camera ? t("Turn off the camera", "إغلاق الكاميرا") : t("Turn on the camera", "فتح الكاميرا")}
            short={t("Camera", "الكاميرا")}
            state={meeting.on.camera ? "on" : "off"}
            pressed={meeting.on.camera}
            blocked={blockedBy("camera")}
            busy={meeting.busy.camera}
            onClick={() => toggle("camera")}
          />
          <DeviceMenu kinds={["videoinput"]} label={t("Choose a camera", "اختيار الكاميرا")} />
          {canShareScreens && (
            <Control
              icon={<MonitorUp className="size-5" />}
              label={meeting.on.screen_share ? t("Stop the screen share", "إيقاف مشاركة الشاشة") : t("Share your screen", "مشاركة الشاشة")}
              short={t("Share", "الشاشة")}
              state={meeting.on.screen_share ? "on" : "neutral"}
              pressed={meeting.on.screen_share}
              blocked={blockedBy("screen_share")}
              busy={meeting.busy.screen_share}
              onClick={() => toggle("screen_share")}
            />
          )}
          <Control
            icon={<Hand className="size-5" />}
            label={handUp ? t("Lower your hand", "خفض اليد") : t("Raise your hand", "رفع اليد")}
            short={t("Hand", "اليد")}
            state={handUp ? "on" : "neutral"}
            pressed={handUp}
            blocked={handBlocked}
            busy={movingHand}
            onClick={() => void toggleHand()}
          />
          <HostMenu recordingAllowed={recordingAllowed} onRecord={onRecord} />
          {live && (
            <Control
              icon={view === "map" ? <LayoutGrid className="size-5" /> : <MapIcon className="size-5" />}
              label={view === "map" ? t("Show the meeting full screen", "عرض الاجتماع بملء الشاشة") : t("Show the map", "عرض الخريطة")}
              short={view === "map" ? t("Meeting", "الاجتماع") : t("Map", "الخريطة")}
              onClick={switchView}
            />
          )}
          {inRoom && (
            <button
              type="button"
              onClick={() => {
                if (!session.leaveRoom()) {
                  toast.info(t("There is no way out of this room on the map.", "لا يوجد مخرج من هذه الغرفة على الخريطة."));
                }
              }}
              className={`flex h-11 items-center gap-2 rounded-xl bg-[#b91c1c] px-3 text-xs font-bold text-white cursor-pointer hover:bg-[#991b1b] ${FOCUS}`}
            >
              <DoorOpen className="size-5" />
              <span className="sr-only whitespace-nowrap @2xl:not-sr-only">{t("Leave room", "مغادرة الغرفة")}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 @lg:gap-1.5">
          {panelButton("people", <Users className="size-5" />, t("People", "الأشخاص"), waitingGuests)}
          {panelButton("rooms", <DoorOpen className="size-5" />, t("Rooms", "الغرف"))}
          {(api.roomChat || panel === "chat") &&
            panelButton("chat", <MessageSquare className="size-5" />, t("Chat", "الدردشة"), unread)}
        </div>
      </div>
    </div>
  );
}
