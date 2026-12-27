interface HeroBadge {
  title: string;
  meta: string;
}

interface HeroContent {
  title: string;
  subtitle: string;
  primaryCta: { label: string; to: string };
  secondaryCta: { label: string; to: string };
  joinedBadge: HeroBadge;
  recordingBadge: HeroBadge;
}

export const HERO_DATA: { en: HeroContent; ar: HeroContent } = {
  en: {
    title: "The office your team walks into, and the attendance that proves it.",
    subtitle:
      "Cirvo is a virtual office where mentors and students move, talk and meet in one shared space — while every arrival, late minute and connected hour is measured and reported.",
    primaryCta: { label: "Create your office", to: "/auth/register-company" },
    secondaryCta: { label: "Walk around the demo", to: "/auth/register-company" },
    joinedBadge: {
      title: "Sara joined Studio A",
      meta: "6:07 PM · on time (grace 10 min)",
    },
    recordingBadge: {
      title: "Recording uploaded",
      meta: "Saved to Google Drive · 48 min",
    },
  },
  ar: {
    title: "المكتب الذي يدخله فريقك، والحضور الذي يُثبِته.",
    subtitle:
      "سيرفو هو مكتب افتراضي يتحرك فيه المنتورون والطلاب ويتحدثون ويلتقون في مساحة واحدة مشتركة — بينما تُقاس كل زيارة ودقيقة تأخير وساعة اتصال وتُوثَّق في تقارير.",
    primaryCta: { label: "أنشئ مكتبك", to: "/auth/register-company" },
    secondaryCta: { label: "جرب الديمو", to: "/auth/register-company" },
    joinedBadge: {
      title: "سارة انضمت إلى Studio A",
      meta: "6:07 م · في الموعد (سماح 10 دقائق)",
    },
    recordingBadge: {
      title: "تم رفع التسجيل",
      meta: "تم الحفظ في Google Drive · 48 دقيقة",
    },
  },
};
