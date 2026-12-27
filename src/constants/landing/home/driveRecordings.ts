import type { DriveRecordingItem } from "@/types/landing";

interface DriveRecordingsContent {
  title: string;
  description: string;
  bullets: string[];
  items: DriveRecordingItem[];
}

export const DRIVE_RECORDINGS_FEATURE: {
  en: DriveRecordingsContent;
  ar: DriveRecordingsContent;
} = {
  en: {
    title: "Recordings land in your Google Drive by themselves",
    description:
      "Connect Drive once, pick a folder, and finished meetings upload in the background with retries.",
    bullets: [
      "Organized as Organization / Year / Month / Team / Session",
      "Links stay private by default",
      "Failed uploads alert an admin with a safe retry",
    ],
    items: [
      {
        id: "frontend-standup",
        title: "Frontend standup · Dec 1",
        subtitle: "48 min · 612 MB",
        statusLabel: "Uploaded",
        statusType: "uploaded",
      },
      {
        id: "design-critique",
        title: "Design critique · Dec 1",
        subtitle: "1h 12m · 1.1 GB",
        statusLabel: "Uploading",
        statusType: "uploading",
        progress: 62,
      },
      {
        id: "backend-office-hours",
        title: "Backend office hours",
        subtitle: "Attempt 2 of 5",
        statusLabel: "Retrying",
        statusType: "retrying",
        progress: 24,
      },
    ] satisfies DriveRecordingItem[],
  },
  ar: {
    title: "تصل التسجيلات إلى Google Drive تلقائيًا",
    description:
      "اربط Drive مرة واحدة، اختار المجلد، والاجتماعات المنتهية تترفع في الخلفية مع إعادة المحاولة.",
    bullets: [
      "منظمة كالتالي: المؤسسة / السنة / الشهر / الفريق / الجلسة",
      "الروابط تفضل خاصة افتراضيًا",
      "الرفع الفاشل ينبه الأدمن مع إعادة محاولة آمنة",
    ],
    items: [
      {
        id: "frontend-standup",
        title: "اجتماع الفرونت إند · 1 ديسمبر",
        subtitle: "48 دقيقة · 612 ميجا",
        statusLabel: "تم الرفع",
        statusType: "uploaded",
      },
      {
        id: "design-critique",
        title: "مراجعة التصميم · 1 ديسمبر",
        subtitle: "ساعة و12 د · 1.1 جيجا",
        statusLabel: "جارٍ الرفع",
        statusType: "uploading",
        progress: 62,
      },
      {
        id: "backend-office-hours",
        title: "ساعات الباك إند المكتبية",
        subtitle: "المحاولة 2 من 5",
        statusLabel: "إعادة المحاولة",
        statusType: "retrying",
        progress: 24,
      },
    ] satisfies DriveRecordingItem[],
  },
};
