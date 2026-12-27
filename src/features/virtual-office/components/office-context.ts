import { createContext, useContext, useSyncExternalStore } from "react";
import { useSettings } from "@/context/useSettings";
import type { HostApi, OfficeApi } from "../api";
import type { MeetingSnapshot } from "../media/MeetingClient";
import type { OfficeSession } from "../session";
import type { WorldSnapshot } from "../world/WorldClient";

export interface OfficeContextValue {
  session: OfficeSession;
  api: OfficeApi;

  host: HostApi | null;
  workspaceId: string;

  orgId: string | null;
}

export const OfficeContext = createContext<OfficeContextValue | null>(null);

export function useOffice(): OfficeContextValue {
  const value = useContext(OfficeContext);
  if (!value) throw new Error("useOffice must be used inside the office");
  return value;
}

export function useWorld(): WorldSnapshot {
  const { world } = useOffice().session;
  return useSyncExternalStore(world.subscribe, world.getSnapshot);
}

export function useMeeting(): MeetingSnapshot {
  const { meeting } = useOffice().session;
  return useSyncExternalStore(meeting.subscribe, meeting.getSnapshot);
}

export const plainId = (playerId: string | null) => (playerId ?? "").replace(/^[a-z]+:/, "");

const ARABIC_COUNT = new Intl.PluralRules("ar");

export function useOfficeText() {
  const { t, language } = useSettings();
  const peopleInArabic = (count: number) => {
    if (count === 1) return "شخص واحد";
    if (count === 2) return "شخصان";
    const form = ARABIC_COUNT.select(count);
    return `${count} ${form === "few" ? "أشخاص" : form === "many" ? "شخصًا" : "شخص"}`;
  };
  return {
    people: (count: number) =>
      language === "ar" ? peopleInArabic(count) : count === 1 ? "1 person" : `${count} people`,
    role: (role: string) =>
      role === "admin"
        ? t("Admin", "أدمن")
        : role === "mentor"
          ? t("Mentor", "منتور")
          : role === "guest"
            ? t("Guest", "ضيف")
            : t("Student", "طالب"),
    status: (status: string) =>
      status === "busy"
        ? t("Busy", "مشغول")
        : status === "away"
          ? t("Away", "بعيد")
          : status === "break"
            ? t("On a break", "في استراحة")
            : t("Available", "متاح"),
    openArea: t("Open area", "المساحة المفتوحة"),
  };
}
