import { useEffect } from "react";
import { useSettings } from "@/context/useSettings";
import { toast } from "../lib/toast";
import { useOffice } from "./office-context";

export function useMeetingNotices(): void {
  const { t } = useSettings();
  const { meeting } = useOffice().session;
  useEffect(
    () =>
      meeting.onNotice((notice) => {
        if (notice.kind === "host-muted") {
          toast.info(t("A host muted you.", "كتم أحد المضيفين صوتك."));
          return;
        }
        if (notice.kind === "host-stopped-share") {
          toast.info(t("A host stopped your screen sharing.", "أوقف أحد المضيفين مشاركة شاشتك."));
          return;
        }
        const [device, thing] =
          notice.source === "microphone"
            ? [t("microphone", "ميكروفون"), t("the microphone", "الميكروفون")]
            : notice.source === "camera"
              ? [t("camera", "كاميرا"), t("the camera", "الكاميرا")]
              : [t("screen", "شاشة"), t("screen sharing", "مشاركة الشاشة")];
        const reasons = {
          denied: t(
            `The browser is blocking ${thing}. Allow it from the icon beside the page address, then try again.`,
            `المتصفح يمنع ${thing}. فعّل الإذن من الأيقونة بجوار عنوان الصفحة ثم حاول مرة أخرى.`,
          ),
          missing: t(`No ${device} was found on this device.`, `لا يوجد ${device} على هذا الجهاز.`),
          busy: t(
            `Another app is using ${thing}. Close it and try again.`,
            `برنامج آخر يستخدم ${thing}. أغلقه ثم حاول مرة أخرى.`,
          ),
          failed: t(`Couldn't start ${thing}.`, `تعذّر تشغيل ${thing}.`),
        };
        toast.error(reasons[notice.reason]);
      }),
    [meeting, t],
  );
}
