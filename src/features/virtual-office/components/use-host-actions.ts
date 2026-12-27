import { useSettings } from "@/context/useSettings";
import { apiErrorMessage } from "@/lib/apiError";
import { toast } from "../lib/toast";
import { useMeeting, useOffice, useWorld } from "./office-context";

export function useHostActions() {
  const { t } = useSettings();
  const { host } = useOffice();
  const { roomId } = useWorld();
  const meeting = useMeeting();
  if (!host || roomId === null || !meeting.host || meeting.roomId !== roomId) return null;

  const failed = t("That did not work. Try again.", "لم يتم ذلك. حاول مرة أخرى.");

  const run = async (call: Promise<unknown>, done?: string): Promise<boolean> => {
    try {
      await call;
      if (done) toast.success(done);
      return true;
    } catch (error) {
      toast.error(apiErrorMessage(error, failed));
      return false;
    }
  };

  return {
    mute: (muted: boolean, identity?: string) =>
      void run(
        host.mute(roomId, muted, identity),
        identity
          ? undefined
          : muted
            ? t("Everyone is muted.", "تم كتم الجميع.")
            : t("Microphones are allowed again.", "تم السماح بالميكروفونات."),
      ),
    allowSharing: (allowed: boolean, identity?: string) =>
      void run(
        host.allowSharing(roomId, allowed, identity),
        identity
          ? undefined
          : allowed
            ? t("Everyone can share their screen.", "يمكن للجميع مشاركة الشاشة.")
            : t("Screen sharing is for hosts only.", "مشاركة الشاشة للمضيفين فقط."),
      ),
    lowerHands: (identity?: string) => void run(host.lowerHands(roomId, identity)),
    startRecording: () => host.startRecording(roomId),
    stopRecording: async () => {
      try {
        const stopped = await host.stopRecording(roomId);
        if (stopped > 0) toast.success(t("Recording stopped.", "تم إيقاف التسجيل."));
        else toast.info(t("No running recording was found.", "لم يتم العثور على تسجيل جارٍ."));
      } catch (error) {
        toast.error(apiErrorMessage(error, failed));
      }
    },
  };
}
