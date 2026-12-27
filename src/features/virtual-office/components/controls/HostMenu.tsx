import { useSettings } from "@/context/useSettings";
import { useHostActions } from "../use-host-actions";
import { useMeeting } from "../office-context";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { CircleDot, Hand, Mic, MicOff, MonitorUp, ShieldCheck } from "lucide-react";
import { FOCUS } from "./constants";

export function HostMenu({ recordingAllowed, onRecord }: { recordingAllowed: boolean; onRecord: () => void }) {
  const { t } = useSettings();
  const actions = useHostActions();
  const { muteAll, sharingAllowed, recording, people } = useMeeting();
  if (!actions) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("Host controls", "أدوات المضيف")}
        title={t("Host controls", "أدوات المضيف")}
        className={`flex h-13 min-w-11 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-semibold @lg:min-w-13 @lg:px-2 text-text-ink cursor-pointer hover:bg-[#eef1f8] dark:text-white dark:hover:bg-white/10 ${FOCUS}`}
      >
        <ShieldCheck className="size-5" />
        <span className="hidden leading-none @lg:block">{t("Host", "المضيف")}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="center" className="w-64">
        <DropdownMenuItem onClick={() => actions.mute(!muteAll)}>
          {muteAll ? <Mic className="size-4" /> : <MicOff className="size-4" />}
          {muteAll ? t("Allow microphones", "السماح بالميكروفونات") : t("Mute everyone", "كتم الجميع")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => actions.allowSharing(!sharingAllowed)}>
          <MonitorUp className="size-4" />
          {sharingAllowed
            ? t("Only hosts can share screens", "مشاركة الشاشة للمضيفين فقط")
            : t("Let everyone share screens", "السماح للجميع بمشاركة الشاشة")}
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!people.some((person) => person.hand !== null)}
          onClick={() => actions.lowerHands()}
        >
          <Hand className="size-4" />
          {t("Lower all hands", "خفض كل الأيدي")}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {recording ? (
          <DropdownMenuItem variant="destructive" onClick={() => void actions.stopRecording()}>
            <CircleDot className="size-4" />
            {t("Stop recording", "إيقاف التسجيل")}
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem disabled={!recordingAllowed} onClick={onRecord}>
            <CircleDot className="size-4" />
            {recordingAllowed
              ? t("Record this meeting", "تسجيل الاجتماع")
              : t("Recording is off in this room", "التسجيل غير مفعّل في هذه الغرفة")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
