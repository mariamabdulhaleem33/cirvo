import type { RoomAccessRules, RoomPrivacy, RoomTheme } from "@/types/dashboard/admin/rooms";

export const THEME_HEADER: Record<
  RoomTheme,
  { bg: string; tile: string; shadow: string }
> = {
  blue: {
    bg: "bg-[#eaf2fc]",
    tile: "bg-[#93c5fd]",
    shadow: "bg-[#60a5fa]/50",
  },
  purple: {
    bg: "bg-[#f1ecfc]",
    tile: "bg-[#c4b5fd]",
    shadow: "bg-[#a78bfa]/50",
  },
  coral: {
    bg: "bg-[#fceeed]",
    tile: "bg-[#fda4af]",
    shadow: "bg-[#fb7185]/50",
  },
  cyan: {
    bg: "bg-[#e7f7fa]",
    tile: "bg-[#67e8f9]",
    shadow: "bg-[#22d3ee]/50",
  },
  amber: {
    bg: "bg-[#fbf3e6]",
    tile: "bg-[#fcd34d]",
    shadow: "bg-[#fbbf24]/50",
  },
  mint: {
    bg: "bg-[#e9f7f1]",
    tile: "bg-[#6ee7b7]",
    shadow: "bg-[#34d399]/50",
  },
};

export const PRIVACY_META: Record<
  RoomPrivacy,
  { dot: string; text: string; en: string; ar: string }
> = {
  public: {
    dot: "bg-[#10b981]",
    text: "text-[#047857] dark:text-[#34d399]",
    en: "Public",
    ar: "عام",
  },
  private_invite: {
    dot: "bg-[#ef4444]",
    text: "text-[#b91c1c] dark:text-[#f87171]",
    en: "Private, invite only",
    ar: "خاص، بدعوة فقط",
  },
  members_only: {
    dot: "bg-[#2563eb]",
    text: "text-[#2563eb] dark:text-[#8b9aff]",
    en: "Members only",
    ar: "الأعضاء فقط",
  },
  guests_allowed: {
    dot: "bg-[#d97706]",
    text: "text-[#b45309] dark:text-[#fbbf24]",
    en: "Guests allowed",
    ar: "الضيوف مسموح",
  },
};

export const RULE_ITEMS: { key: keyof RoomAccessRules; en: string; ar: string }[] = [
  { key: "privateRoom", en: "Private room", ar: "غرفة خاصة" },
  { key: "allowGuests", en: "Allow guests", ar: "السماح للضيوف" },
  { key: "microphone", en: "Microphone", ar: "الميكروفون" },
  { key: "camera", en: "Camera", ar: "الكاميرا" },
  { key: "screenShare", en: "Screen share", ar: "مشاركة الشاشة" },
  { key: "recordingAllowed", en: "Recording allowed", ar: "السماح بالتسجيل" },
];
