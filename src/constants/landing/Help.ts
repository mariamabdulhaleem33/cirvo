import type { HelpCategoryItem, MostReadArticleItem } from "@/types/landing";

interface HelpHeroContent {
  pill: string;
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  categories: HelpCategoryItem[];
}

const HELP_CATEGORIES_EN: HelpCategoryItem[] = [
  {
    id: "getting-started",
    title: "Getting started",
    description: "Create your organization and invite your team",
    articleCount: 8,
    icon: "star",
    iconBgClass: "bg-[#eef0ff] dark:bg-[#6366f1]/20",
    iconColorClass: "text-[#6366f1] dark:text-[#a5b4fc]",
    keywords: ["organization", "invite", "setup", "onboarding"],
  },
  {
    id: "virtual-office",
    title: "Virtual office",
    description: "Rooms, audio, video and screen sharing",
    articleCount: 12,
    icon: "office",
    iconBgClass: "bg-[#e8f0fe] dark:bg-[#2563eb]/20",
    iconColorClass: "text-[#2563eb] dark:text-[#8b9aff]",
    keywords: ["rooms", "audio", "video", "screen", "livekit"],
  },
  {
    id: "attendance-lateness",
    title: "Attendance & lateness",
    description: "Statuses, grace period and corrections",
    articleCount: 10,
    icon: "attendance",
    iconBgClass: "bg-[#e6f0ff] dark:bg-[#1d7afc]/20",
    iconColorClass: "text-[#1d7afc] dark:text-[#6ea8ff]",
    keywords: ["grace period", "late", "status", "check-in", "corrections"],
  },
  {
    id: "reports",
    title: "Reports",
    description: "Reading reports and exporting",
    articleCount: 6,
    icon: "reports",
    iconBgClass: "bg-[#fef3e6] dark:bg-[#c26a1a]/20",
    iconColorClass: "text-[#c26a1a] dark:text-[#f5a45f]",
    keywords: ["csv", "export", "weekly", "monthly", "analytics"],
  },
  {
    id: "recordings-drive",
    title: "Recordings & Drive",
    description: "Connecting and fixing uploads",
    articleCount: 7,
    icon: "drive",
    iconBgClass: "bg-[#e6f4ea] dark:bg-[#1e8e3e]/20",
    iconColorClass: "text-[#1e8e3e] dark:text-[#4ade80]",
    keywords: ["google drive", "upload", "recording", "permissions"],
  },
  {
    id: "account-billing",
    title: "Account & billing",
    description: "Plans, payment and seats",
    articleCount: 9,
    icon: "billing",
    iconBgClass: "bg-[#fdecea] dark:bg-[#d93025]/20",
    iconColorClass: "text-[#d93025] dark:text-[#f28b82]",
    keywords: ["invoice", "subscription", "seats", "yearly", "monthly"],
  },
];

const HELP_CATEGORIES_AR: HelpCategoryItem[] = [
  {
    id: "getting-started",
    title: "البدء",
    description: "أنشئ مؤسستك وادعُ فريقك",
    articleCount: 8,
    icon: "star",
    iconBgClass: "bg-[#eef0ff] dark:bg-[#6366f1]/20",
    iconColorClass: "text-[#6366f1] dark:text-[#a5b4fc]",
    keywords: ["organization", "invite", "setup", "onboarding", "مؤسسة", "دعوة", "بداية"],
  },
  {
    id: "virtual-office",
    title: "المكتب الافتراضي",
    description: "الغرف والصوت والفيديو ومشاركة الشاشة",
    articleCount: 12,
    icon: "office",
    iconBgClass: "bg-[#e8f0fe] dark:bg-[#2563eb]/20",
    iconColorClass: "text-[#2563eb] dark:text-[#8b9aff]",
    keywords: ["rooms", "audio", "video", "screen", "livekit", "غرف", "صوت", "فيديو"],
  },
  {
    id: "attendance-lateness",
    title: "الحضور والتأخير",
    description: "الحالات وفترة السماح والتعديلات",
    articleCount: 10,
    icon: "attendance",
    iconBgClass: "bg-[#e6f0ff] dark:bg-[#1d7afc]/20",
    iconColorClass: "text-[#1d7afc] dark:text-[#6ea8ff]",
    keywords: ["grace period", "late", "status", "check-in", "corrections", "تأخير", "سماح", "حضور"],
  },
  {
    id: "reports",
    title: "التقارير",
    description: "قراءة التقارير والتصدير",
    articleCount: 6,
    icon: "reports",
    iconBgClass: "bg-[#fef3e6] dark:bg-[#c26a1a]/20",
    iconColorClass: "text-[#c26a1a] dark:text-[#f5a45f]",
    keywords: ["csv", "export", "weekly", "monthly", "analytics", "تقارير", "تصدير"],
  },
  {
    id: "recordings-drive",
    title: "التسجيلات و Drive",
    description: "الربط وإصلاح مشاكل الرفع",
    articleCount: 7,
    icon: "drive",
    iconBgClass: "bg-[#e6f4ea] dark:bg-[#1e8e3e]/20",
    iconColorClass: "text-[#1e8e3e] dark:text-[#4ade80]",
    keywords: ["google drive", "upload", "recording", "permissions", "تسجيلات", "رفع"],
  },
  {
    id: "account-billing",
    title: "الحساب والفوترة",
    description: "الخطط والدفع والمقاعد",
    articleCount: 9,
    icon: "billing",
    iconBgClass: "bg-[#fdecea] dark:bg-[#d93025]/20",
    iconColorClass: "text-[#d93025] dark:text-[#f28b82]",
    keywords: ["invoice", "subscription", "seats", "yearly", "monthly", "فاتورة", "اشتراك"],
  },
];

export const HELP_HERO_DATA: { en: HelpHeroContent; ar: HelpHeroContent } = {
  en: {
    pill: "Help center",
    title: "How can we help?",
    subtitle: "Search the guides or pick a topic below.",
    searchPlaceholder: "How do I change the grace period?",
    categories: HELP_CATEGORIES_EN,
  },
  ar: {
    pill: "مركز المساعدة",
    title: "كيف يمكننا مساعدتك؟",
    subtitle: "ابحث في الأدلة أو اختار موضوع من تحت.",
    searchPlaceholder: "كيف أغيّر فترة السماح؟",
    categories: HELP_CATEGORIES_AR,
  },
};

interface MostReadHelpContent {
  heading: string;
  articles: MostReadArticleItem[];
  supportBanner: {
    title: string;
    description: string;
    ctaLabel: string;
    ctaTo: string;
  };
}

export const MOST_READ_HELP_DATA: { en: MostReadHelpContent; ar: MostReadHelpContent } = {
  en: {
    heading: "Most read",
    articles: [
      {
        id: "counted-lateness",
        title: "How is counted lateness calculated?",
        categoryId: "attendance-lateness",
        summary:
          "Check-in time is compared against the session start plus your workspace grace period.",
      },
      {
        id: "pending-review-status",
        title: "Why does a student show “Pending review”?",
        categoryId: "attendance-lateness",
        summary:
          "Network drops, late joins, or manual edits trigger a review flag before final export.",
      },
      {
        id: "connect-google-drive",
        title: "Connecting Google Drive and picking a folder",
        categoryId: "recordings-drive",
        summary:
          "Authorize your organization Drive, select a target folder, and verify private link defaults.",
      },
      {
        id: "guest-link-speaker",
        title: "Creating a guest link for an outside speaker",
        categoryId: "virtual-office",
        summary:
          "Generate a scoped, time-limited room link without granting full workspace membership.",
      },
      {
        id: "forgot-password",
        title: "A student forget their password",
        categoryId: "account-billing",
        summary:
          "Use the one-time SMS reset code (expires in 5 minutes) or have an admin trigger a reset.",
      },
    ] satisfies MostReadArticleItem[],
    supportBanner: {
      title: "Still need help?",
      description: "Support replies during business hours.",
      ctaLabel: "Contact support",
      ctaTo: "/security/contact",
    },
  },
  ar: {
    heading: "الأكثر قراءة",
    articles: [
      {
        id: "counted-lateness",
        title: "كيف يُحتسب التأخير المحسوب؟",
        categoryId: "attendance-lateness",
        summary:
          "يُقارَن وقت تسجيل الدخول ببداية الجلسة مضافًا إليها فترة السماح الخاصة بمساحة عملك.",
      },
      {
        id: "pending-review-status",
        title: "لماذا يظهر طالب بحالة “قيد المراجعة”؟",
        categoryId: "attendance-lateness",
        summary:
          "يُفعِّل انقطاع الشبكة أو الانضمام المتأخر أو التعديلات اليدوية علامة مراجعة قبل التصدير النهائي.",
      },
      {
        id: "connect-google-drive",
        title: "ربط Google Drive واختيار مجلد",
        categoryId: "recordings-drive",
        summary:
          "امنح صلاحية Drive لمؤسستك، اختار المجلد المستهدف، وتأكد من إعدادات الروابط الخاصة.",
      },
      {
        id: "guest-link-speaker",
        title: "إنشاء رابط ضيف لمحاضر خارجي",
        categoryId: "virtual-office",
        summary:
          "أنشئ رابط غرفة محدود النطاق ومؤقت من غير منح عضوية كاملة لمساحة العمل.",
      },
      {
        id: "forgot-password",
        title: "طالب نسي كلمة المرور",
        categoryId: "account-billing",
        summary:
          "استخدم رمز الاستعادة عبر SMS لمرة واحدة (تنتهي صلاحيته خلال 5 دقائق) أو اطلب من المسؤول تفعيل إعادة التعيين.",
      },
    ] satisfies MostReadArticleItem[],
    supportBanner: {
      title: "ما زلت بحاجة إلى مساعدة؟",
      description: "يرد فريق الدعم خلال ساعات العمل.",
      ctaLabel: "تواصل مع الدعم",
      ctaTo: "/security/contact",
    },
  },
};
