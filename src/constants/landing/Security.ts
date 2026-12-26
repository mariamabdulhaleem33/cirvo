import type { ContactInfoCardItem, SecurityChecklistColumn, SecurityFeatureItem } from "@/types/landing";

interface SecurityHeroContent {
  pill: string;
  title: string;
  subtitle: string;
  features: SecurityFeatureItem[];
}

const SECURITY_FEATURES_EN: SecurityFeatureItem[] = [
  {
    id: "organization-isolation",
    title: "Full organization isolation",
    description:
      "Every request checks the organization on the server. Guessing a record ID shows nothing.",
    icon: "lock-key",
    iconBgClass: "bg-[#eef0ff] dark:bg-[#6366f1]/20",
    iconColorClass: "text-[#6366f1] dark:text-[#a5b4fc]",
  },
  {
    id: "server-side-permissions",
    title: "Server-side permissions",
    description:
      "Hiding a button is not security. Every action is checked by role.",
    icon: "shield",
    iconBgClass: "bg-[#e8f0fe] dark:bg-[#2563eb]/20",
    iconColorClass: "text-[#2563eb] dark:text-[#8b9aff]",
  },
  {
    id: "immutable-audit-log",
    title: "Immutable audit log",
    description:
      "Changes to attendance, roles and links are logged with who, when and why.",
    icon: "audit-log",
    iconBgClass: "bg-[#ede9fe] dark:bg-[#7c5dfa]/20",
    iconColorClass: "text-[#7c5dfa] dark:text-[#b7a6ff]",
  },
  {
    id: "drive-recordings",
    title: "Recordings in your Drive",
    description:
      "Files go to your organization's folder, private links by default.",
    icon: "drive",
    iconBgClass: "bg-[#e6f4ea] dark:bg-[#1e8e3e]/20",
    iconColorClass: "text-[#1e8e3e] dark:text-[#4ade80]",
  },
  {
    id: "phone-sign-in",
    title: "Phone sign-in",
    description:
      "12+ character passwords and one-time SMS reset codes that expire in 5 minutes.",
    icon: "phone",
    iconBgClass: "bg-[#fef3e6] dark:bg-[#c26a1a]/20",
    iconColorClass: "text-[#c26a1a] dark:text-[#f5a45f]",
  },
  {
    id: "retention-policies",
    title: "Retention policies",
    description:
      "Choose how long data stays; it is deleted automatically and logged.",
    icon: "retention",
    iconBgClass: "bg-[#fdecea] dark:bg-[#d93025]/20",
    iconColorClass: "text-[#d93025] dark:text-[#f28b82]",
  },
];

const SECURITY_FEATURES_AR: SecurityFeatureItem[] = [
  {
    id: "organization-isolation",
    title: "عزل كامل لكل مؤسسة",
    description:
      "يُفحَص كل طلب على الخادم من جهة المؤسسة. تخمين رقم سجل لا يُظهر أي شيء.",
    icon: "lock-key",
    iconBgClass: "bg-[#eef0ff] dark:bg-[#6366f1]/20",
    iconColorClass: "text-[#6366f1] dark:text-[#a5b4fc]",
  },
  {
    id: "server-side-permissions",
    title: "صلاحيات على السيرفر",
    description:
      "إخفاء زر ليس أمانًا. يُفحَص كل إجراء حسب الدور.",
    icon: "shield",
    iconBgClass: "bg-[#e8f0fe] dark:bg-[#2563eb]/20",
    iconColorClass: "text-[#2563eb] dark:text-[#8b9aff]",
  },
  {
    id: "immutable-audit-log",
    title: "سجل مراجعة غير قابل للتعديل",
    description:
      "تُسجَّل التغييرات على الحضور والأدوار والروابط مع بيان مَن ومتى ولماذا.",
    icon: "audit-log",
    iconBgClass: "bg-[#ede9fe] dark:bg-[#7c5dfa]/20",
    iconColorClass: "text-[#7c5dfa] dark:text-[#b7a6ff]",
  },
  {
    id: "drive-recordings",
    title: "التسجيلات في Google Drive الخاص بك",
    description:
      "تذهب الملفات إلى مجلد مؤسستك، بروابط خاصة افتراضيًا.",
    icon: "drive",
    iconBgClass: "bg-[#e6f4ea] dark:bg-[#1e8e3e]/20",
    iconColorClass: "text-[#1e8e3e] dark:text-[#4ade80]",
  },
  {
    id: "phone-sign-in",
    title: "تسجيل دخول بالموبايل",
    description:
      "كلمات مرور من 12+ حرفًا ورموز استعادة عبر SMS لمرة واحدة تنتهي صلاحيتها خلال 5 دقائق.",
    icon: "phone",
    iconBgClass: "bg-[#fef3e6] dark:bg-[#c26a1a]/20",
    iconColorClass: "text-[#c26a1a] dark:text-[#f5a45f]",
  },
  {
    id: "retention-policies",
    title: "سياسات الاحتفاظ",
    description:
      "اختر مدة بقاء البيانات؛ تُحذف تلقائيًا ويُسجَّل حذفها.",
    icon: "retention",
    iconBgClass: "bg-[#fdecea] dark:bg-[#d93025]/20",
    iconColorClass: "text-[#d93025] dark:text-[#f28b82]",
  },
];

export const SECURITY_HERO_DATA: { en: SecurityHeroContent; ar: SecurityHeroContent } = {
  en: {
    pill: "Security & privacy",
    title: "Your data stays yours",
    subtitle:
      "Built from day one on organization isolation, server-side permissions and an audit log nobody can edit.",
    features: SECURITY_FEATURES_EN,
  },
  ar: {
    pill: "الأمان والخصوصية",
    title: "تظل بياناتك ملكًا لك",
    subtitle:
      "مبني منذ اليوم الأول على عزل المؤسسات وصلاحيات الخادم وسجل مراجعة لا يمكن لأحد تعديله.",
    features: SECURITY_FEATURES_AR,
  },
};

interface HowWeProtectContent {
  heading: string;
  columns: SecurityChecklistColumn[];
  vulnerabilityBanner: {
    title: string;
    description: string;
    email: string;
    ctaLabel: string;
    ctaHref: string;
  };
}

export const HOW_WE_PROTECT_DATA: { en: HowWeProtectContent; ar: HowWeProtectContent } = {
  en: {
    heading: "How we protect data",
    columns: [
      {
        id: "encryption-and-auth",
        items: [
          "Encryption in transit (TLS 1.2+) and at rest",
          "Passwords stored with a strong hash, never as text",
          "Sessions revoked on every device when a password changes",
        ],
      },
      {
        id: "access-and-monitoring",
        items: [
          "One sign-in error for a wrong number or wrong password",
          "Attempt limits per number and per device",
          "Any staff access to customer data is logged",
        ],
      },
    ] satisfies SecurityChecklistColumn[],
    vulnerabilityBanner: {
      title: "Found a vulnerability?",
      description:
        "Send it to security@cirvo.app and we will respond within 48 hours.",
      email: "security@cirvo.app",
      ctaLabel: "Report an issue",
      ctaHref: "/security/contact",
    },
  },
  ar: {
    heading: "كيف نحمي البيانات",
    columns: [
      {
        id: "encryption-and-auth",
        items: [
          "تشفير أثناء النقل (TLS 1.2+) وأثناء التخزين",
          "كلمات المرور مخزَّنة بتجزئة قوية، وليست كنص صريح أبدًا",
          "تُلغى الجلسات على جميع الأجهزة عند تغيير كلمة المرور",
        ],
      },
      {
        id: "access-and-monitoring",
        items: [
          "رسالة خطأ واحدة سواء الرقم غلط أو كلمة المرور غلط",
          "حدود للمحاولات لكل رقم ولكل جهاز",
          "يُسجَّل أي وصول من فريق العمل إلى بيانات العملاء",
        ],
      },
    ] satisfies SecurityChecklistColumn[],
    vulnerabilityBanner: {
      title: "لقيت ثغرة؟",
      description:
        "ابعتها على security@cirvo.app وهنرد خلال 48 ساعة.",
      email: "security@cirvo.app",
      ctaLabel: "بلغ عن مشكلة",
      ctaHref: "/security/contact",
    },
  },
};

interface ContactPageContent {
  pill: string;
  title: string;
  subtitle: string;
  formTitle: string;
  /** Field labels from the API (fall back to built-in translations). */
  formLabels?: {
    name?: string;
    organization?: string;
    phone?: string;
    email?: string;
    teamSize?: string;
    message?: string;
  };
  teamSizes: string[];
  countryCodes: { code: string; label: string }[];
  submitLabel: string;
  /** Success message after the form is sent. */
  sentMessage?: string;
  infoCards: ContactInfoCardItem[];
}

export const CONTACT_PAGE_DATA: { en: ContactPageContent; ar: ContactPageContent } = {
  en: {
    pill: "Contact",
    title: "Want to try Cirvo with your team? Talk to us",
    subtitle:
      "We reply within one business day. Need a live demo? We will book a time with you.",
    formTitle: "Send us a message",
    teamSizes: ["1-15", "16-50", "51-200", "200+"],
    countryCodes: [
      { code: "+20", label: "EG" },
      { code: "+966", label: "SA" },
      { code: "+971", label: "AE" },
    ],
    submitLabel: "Send message",
    infoCards: [
      {
        id: "email",
        label: "Email",
        value: "hello@cirvo.app",
        icon: "mail",
        iconBgClass: "bg-[#e8f0fe] dark:bg-[#2563eb]/20",
        iconColorClass: "text-[#2563eb] dark:text-[#8b9aff]",
      },
      {
        id: "phone",
        label: "Phone & WhatsApp",
        value: "+20 10 0000 1234",
        icon: "phone",
        iconBgClass: "bg-[#e8f0fe] dark:bg-[#2563eb]/20",
        iconColorClass: "text-[#2563eb] dark:text-[#8b9aff]",
      },
      {
        id: "hours",
        label: "Reply hours",
        value: "Sun – Thu, 9 AM – 6 PM",
        icon: "clock",
        iconBgClass: "bg-[#e8f0fe] dark:bg-[#2563eb]/20",
        iconColorClass: "text-[#2563eb] dark:text-[#8b9aff]",
      },
      {
        id: "office",
        label: "Office",
        value: "Cairo, Egypt",
        icon: "globe",
        iconBgClass: "bg-[#e8f0fe] dark:bg-[#2563eb]/20",
        iconColorClass: "text-[#2563eb] dark:text-[#8b9aff]",
      },
    ] satisfies ContactInfoCardItem[],
  },
  ar: {
    pill: "تواصل معنا",
    title: "هل تريد تجربة سيرفو مع فريقك؟ تواصل معنا",
    subtitle:
      "بنرد خلال يوم عمل واحد. محتاج ديمو لايف؟ هنحجز معاد معاك.",
    formTitle: "ابعتلنا رسالة",
    teamSizes: ["1-15", "16-50", "51-200", "200+"],
    countryCodes: [
      { code: "+20", label: "EG" },
      { code: "+966", label: "SA" },
      { code: "+971", label: "AE" },
    ],
    submitLabel: "ابعت الرسالة",
    infoCards: [
      {
        id: "email",
        label: "البريد الإلكتروني",
        value: "hello@cirvo.app",
        icon: "mail",
        iconBgClass: "bg-[#e8f0fe] dark:bg-[#2563eb]/20",
        iconColorClass: "text-[#2563eb] dark:text-[#8b9aff]",
      },
      {
        id: "phone",
        label: "التليفون وواتساب",
        value: "+20 10 0000 1234",
        icon: "phone",
        iconBgClass: "bg-[#e8f0fe] dark:bg-[#2563eb]/20",
        iconColorClass: "text-[#2563eb] dark:text-[#8b9aff]",
      },
      {
        id: "hours",
        label: "ساعات الرد",
        value: "الأحد – الخميس، 9 ص – 6 م",
        icon: "clock",
        iconBgClass: "bg-[#e8f0fe] dark:bg-[#2563eb]/20",
        iconColorClass: "text-[#2563eb] dark:text-[#8b9aff]",
      },
      {
        id: "office",
        label: "المكتب",
        value: "القاهرة، مصر",
        icon: "globe",
        iconBgClass: "bg-[#e8f0fe] dark:bg-[#2563eb]/20",
        iconColorClass: "text-[#2563eb] dark:text-[#8b9aff]",
      },
    ] satisfies ContactInfoCardItem[],
  },
};
