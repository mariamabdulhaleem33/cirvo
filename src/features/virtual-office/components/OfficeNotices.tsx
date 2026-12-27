import { useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import type { MeetingProblem } from "../media/MeetingClient";
import { useMeeting, useOffice, useWorld } from "./office-context";
import { Action, IconAction } from "./parts";

function Banner({ urgent = false, action, children }: { urgent?: boolean; action?: ReactNode; children: ReactNode }) {
  return (
    <div
      role={urgent ? "alert" : "status"}
      className={`pointer-events-auto flex max-w-xl flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl px-4 py-2 text-sm font-medium shadow-lg ${
        urgent ? "bg-[#fff1d6] text-[#5c3a00]" : "bg-white text-[#202226] dark:bg-[#1d2547] dark:text-white"
      }`}
    >
      <span className="min-w-0 flex-1">{children}</span>
      {action}
    </div>
  );
}

function AloneNotice() {
  const { t } = useSettings();
  const { world } = useOffice().session;
  const { unreachable } = useWorld();
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  if (!unreachable) return <Banner>{t("Connecting the live map…", "جارٍ توصيل الخريطة المباشرة…")}</Banner>;
  return (
    <Banner
      urgent
      action={
        <span className="flex items-center gap-1">
          <Action tone="solid" onClick={world.retryNow}>
            {t("Try now", "حاول الآن")}
          </Action>
          <IconAction label={t("Hide", "إخفاء")} onClick={() => setHidden(true)}>
            <X className="size-4 text-[#5c3a00]" />
          </IconAction>
        </span>
      }
    >
      <strong className="block font-bold">{t("The live map is not connected", "الخريطة المباشرة غير متصلة")}</strong>
      {t(
        "You and others can't see each other on the map, and this visit may not count as attendance. Rooms, their meetings and the chat work.",
        "لا ترى الآخرين على الخريطة ولا يرونك، وقد لا تُحتسب هذه الزيارة حضورًا. أما الغرف واجتماعاتها والدردشة فتعمل.",
      )}
      <span className="mt-1 block text-xs font-normal">
        {t(
          "The office server is down, or does not accept connections from",
          "خادم المكتب متوقف، أو لا يقبل الاتصال من",
        )}{" "}
        <bdi dir="ltr" className="font-mono">
          {window.location.origin}
        </bdi>
      </span>
    </Banner>
  );
}

interface OfficeNoticesProps {
  waitingGuests: number;
  onGuests: () => void;

  onWatch: (() => void) | null;
}

export default function OfficeNotices({ waitingGuests, onGuests, onWatch }: OfficeNoticesProps) {
  const { t } = useSettings();
  const { session } = useOffice();
  const world = useWorld();
  const meeting = useMeeting();
  const sharing = meeting.people.find((person) => !person.local && person.screen);

  const { soundBlocked } = meeting;
  useEffect(() => {
    if (!soundBlocked) return;
    const allow = () => session.meeting.allowSound();
    window.addEventListener("pointerup", allow);
    window.addEventListener("keydown", allow);
    return () => {
      window.removeEventListener("pointerup", allow);
      window.removeEventListener("keydown", allow);
    };
  }, [soundBlocked, session]);

  const problems: Record<MeetingProblem, string> = {
    closed: t("Voice is not open to you here.", "الصوت غير متاح لك هنا."),
    "other-tab": t("Your voice moved to another tab.", "انتقل صوتك إلى تبويب آخر."),
    removed: t("You were removed from this conversation.", "تم إخراجك من هذه المحادثة."),
    unreachable: t("Voice and video are not connecting.", "تعذّر توصيل الصوت والفيديو."),
  };

  return (
    <>
      {world.phase === "reconnecting" && (
        <Banner
          urgent
          action={
            world.unreachable && (
              <Action tone="solid" onClick={session.world.retryNow}>
                {t("Try now", "حاول الآن")}
              </Action>
            )
          }
        >
          {world.unreachable
            ? t(
                "The office server is not answering. We keep trying.",
                "خادم المكتب لا يستجيب. نواصل المحاولة.",
              )
            : t("Connection lost. Getting you back in…", "انقطع الاتصال. جارٍ إعادتك إلى مكانك…")}
        </Banner>
      )}
      {world.phase === "alone" && <AloneNotice />}
      {meeting.phase === "failed" && meeting.problem && (
        <Banner urgent action={<Action tone="solid" onClick={() => session.meeting.retry()}>{t("Try again", "حاول مرة أخرى")}</Action>}>
          {problems[meeting.problem]}
        </Banner>
      )}
      {meeting.phase === "off" && world.phase !== "reconnecting" && world.roomId !== null && !world.arriving && (
        <Banner action={<Action tone="solid" onClick={() => session.rejoinRoom()}>{t("Join again", "العودة إليها")}</Action>}>
          {t("You left this room's conversation.", "غادرت محادثة هذه الغرفة.")}
        </Banner>
      )}
      {soundBlocked && (
        <Banner urgent action={<Action tone="solid" onClick={() => session.meeting.allowSound()}>{t("Turn on sound", "تشغيل الصوت")}</Action>}>
          {t("The browser is holding back the sound.", "المتصفح يوقف الصوت مؤقتًا.")}
        </Banner>
      )}
      {waitingGuests > 0 && (
        <Banner action={<Action tone="solid" onClick={onGuests}>{t("See who", "عرض الضيوف")}</Action>}>
          {waitingGuests === 1
            ? t("A guest is waiting to be let in.", "ضيف ينتظر السماح له بالدخول.")
            : t(`${waitingGuests} guests are waiting to be let in.`, `عدد الضيوف المنتظرين: ${waitingGuests}.`)}
        </Banner>
      )}
      {sharing && onWatch && (
        <Banner action={<Action tone="solid" onClick={onWatch}>{t("Watch", "مشاهدة")}</Action>}>
          {t(`${sharing.name} is sharing a screen.`, `${sharing.name} يشارك شاشته.`)}
        </Banner>
      )}
    </>
  );
}

export function RecordingNotice() {
  const { t } = useSettings();
  const { session } = useOffice();
  const { recording } = useMeeting();
  const [agreed, setAgreed] = useState(false);

  if (!recording && agreed) setAgreed(false);
  if (!recording || agreed) return null;
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0b0e23]/70 p-4">
      <div
        role="alertdialog"
        aria-labelledby="recording-title"
        aria-describedby="recording-text"
        className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-2xl dark:bg-bg-secondary"
      >
        <h2 id="recording-title" className="flex items-center gap-2 text-base font-bold text-text-ink">
          <span aria-hidden="true" className="size-3 rounded-full bg-[#dc2626]" />
          {t("This meeting is being recorded", "هذا الاجتماع يُسجَّل الآن")}
        </h2>
        <p id="recording-text" className="text-sm leading-relaxed text-text-sub">
          {t(
            "What is said and shared in this room is recorded and saved to the organization's Google Drive. Leave the room if you do not agree.",
            "يُسجَّل ما يُقال ويُعرض في هذه الغرفة ويُحفظ في Google Drive الخاص بالمؤسسة. غادر الغرفة إن كنت لا توافق.",
          )}
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <Action
            onClick={() => {
              session.leaveRoom();
              setAgreed(true);
            }}
          >
            {t("Leave the room", "مغادرة الغرفة")}
          </Action>
          <Action tone="solid" autoFocus onClick={() => setAgreed(true)}>
            {t("I agree, stay", "أوافق، البقاء")}
          </Action>
        </div>
      </div>
    </div>
  );
}
