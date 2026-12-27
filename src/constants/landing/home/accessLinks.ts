import type { AccessLinkIconType, AccessLinkItem, RecordingStatusType } from "@/types/landing";
import { Globe, Link2, Lock, User } from "lucide-react";

export const STATUS_STYLES: Record<
  RecordingStatusType,
  { badge: string; dot: string; bar?: string }
> = {
  uploaded: {
    badge: "bg-[#e7f7ef] text-[#178754] dark:bg-[#178754]/20 dark:text-[#4ade80]",
    dot: "bg-[#178754]",
  },
  uploading: {
    badge: "bg-[#ebf0ff] text-[#2855e8] dark:bg-[#2855e8]/20 dark:text-[#7aa2ff]",
    dot: "bg-[#2855e8]",
    bar: "bg-linear-to-r  from-[#4F3FE3] via-[#2952C6] to-[#0E7490]",
  },
  retrying: {
    badge: "bg-[#fbf1e8] text-[#c25917] dark:bg-[#c25917]/20 dark:text-[#f5a45f]",
    dot: "bg-[#c25917]",
    bar: "bg-linear-to-r  from-[#4F3FE3] via-[#2952C6] to-[#0E7490]",
  },
};

export const ICON_MAP: Record<AccessLinkIconType, typeof Link2> = {
  link: Link2,
  globe: Globe,
  user: User,
  lock: Lock,
};

interface AccessLinksContent {
  title: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
  links: AccessLinkItem[];
}

export const ACCESS_LINKS_FEATURE: {
  en: AccessLinksContent;
  ar: AccessLinksContent;
} = {
  en: {
    title: "Links that open the right door, and only that door",
    description:
      "Private links still require sign-in. Guest links come with expiry, a participant cap and host approval. A guest can never act as a student or mentor.",
    ctaLabel: "See access link",
    ctaTo: "/security",
    links: [
      {
        id: "private-workspace-link",
        title: "Private workspace link",
        subtitle: "Still needs sign-in and membership",
        status: "Active",
        icon: "link",
      },
      {
        id: "public-guest-link",
        title: "Public guest link",
        subtitle: "Expires Dec 8 · max 20 guests · host approval",
        status: "Active",
        icon: "globe",
      },
      {
        id: "member-invitation",
        title: "Member Invitation",
        subtitle: "For a pending, approved member",
        status: "Active",
        icon: "user",
      },
      {
        id: "passwordless-link",
        title: "Passwordless link",
        subtitle: "Single use · bound to one person · 15 min",
        status: "Active",
        icon: "lock",
      },
    ] satisfies AccessLinkItem[],
  },
  ar: {
    title: "روابط تفتح الباب الصح، وبس الباب ده",
    description:
      "الروابط الخاصة ما تزال تتطلب تسجيل الدخول. تأتي روابط الضيوف بتاريخ انتهاء وحد أقصى للمشاركين وموافقة المضيف. ولا يمكن للضيف أبدًا أن يتصرّف كطالب أو منتور.",
    ctaLabel: "شوف رابط الوصول",
    ctaTo: "/security",
    links: [
      {
        id: "private-workspace-link",
        title: "رابط مساحة عمل خاص",
        subtitle: "ما يزال يتطلب تسجيل الدخول وعضوية",
        status: "نشط",
        icon: "link",
      },
      {
        id: "public-guest-link",
        title: "رابط ضيوف عام",
        subtitle: "ينتهي 8 ديسمبر · 20 ضيف كحد أقصى · موافقة المضيف",
        status: "نشط",
        icon: "globe",
      },
      {
        id: "member-invitation",
        title: "دعوة عضو",
        subtitle: "لعضو معلق بانتظار الموافقة",
        status: "نشط",
        icon: "user",
      },
      {
        id: "passwordless-link",
        title: "رابط بدون كلمة مرور",
        subtitle: "استخدام واحد · مرتبط بشخص واحد · 15 دقيقة",
        status: "نشط",
        icon: "lock",
      },
    ] satisfies AccessLinkItem[],
  },
};
