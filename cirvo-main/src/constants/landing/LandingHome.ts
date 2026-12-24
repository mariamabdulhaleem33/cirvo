import type {
  AccessLinkIconType,
  AccessLinkItem,
  DriveRecordingItem,
  ExploreCardIconType,
  ExploreCardItem,
  FaqItem,
  PricingPlanItem,
  RecordingStatusType,
  RoleCardItem,
  TestimonialItem,
} from "@/types/landing";
import {
  Globe,
  HelpCircle,
  Link2,
  Lock,
  Shield,
  TrendingUp,
  User,
} from "lucide-react";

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

export const TRUSTED_BY_ORGS = {
  en: [
    "Nadeem Academy",
    "Orbit Labs",
    "Masar Bootcamp",
    "Qimma Tech",
    "Lumen School",
  ],
  ar: [
    "أكاديمية نديم",
    "Orbit Labs",
    "بوتكامب مسار",
    "قمة تك",
    "مدرسة لومن",
  ],
};

export const TRUSTED_BY_LABEL = {
  en: "Trusted by teams at",
  ar: "موثوق من فرق في",
};

interface WorkflowStep {
  step: string;
  title: string;
  description: string;
}

export const WORKFLOW_STEPS: { en: WorkflowStep[]; ar: WorkflowStep[] } = {
  en: [
    {
      step: "1",
      title: "Schedule",
      description:
        "Set days, hours, timezone and a grace period for each mentor and student.",
    },
    {
      step: "2",
      title: "Join",
      description:
        "Members sign in with their phone and walk into the virtual office.",
    },
    {
      step: "3",
      title: "Measure",
      description:
        "Joins, heartbeats, disconnects and breaks become verified connected time.",
    },
    {
      step: "4",
      title: "Report",
      description:
        "Daily, weekly and monthly reports per team, mentor and student, exportable to CSV.",
    },
  ],
  ar: [
    {
      step: "1",
      title: "حدد الجدول",
      description:
        "حدد الأيام والساعات والمنطقة الزمنية وفترة السماح لكل منتور وطالب.",
    },
    {
      step: "2",
      title: "انضم",
      description:
        "الأعضاء يسجلوا دخولهم برقم الموبايل ويدخلوا المكتب الافتراضي.",
    },
    {
      step: "3",
      title: "قِس",
      description:
        "الانضمام والنبضات وقطع الاتصال والاستراحات تتحول لوقت اتصال موثق.",
    },
    {
      step: "4",
      title: "استخرج التقارير",
      description:
        "تقارير يومية وأسبوعية وشهرية لكل فريق ومنتور وطالب، قابلة للتصدير CSV.",
    },
  ],
};

export const WORKFLOW_HEADER = {
  en: {
    title: "How Cirvo works",
    subtitle: "From schedule to proof in four steps.",
  },
  ar: {
    title: "كيف يعمل سيرفو",
    subtitle: "من الجدول إلى الإثبات في أربع خطوات.",
  },
};

interface AttendanceMetric {
  label: string;
  value: string;
}

interface AttendanceFeatureContent {
  title: string;
  description: string;
  bullets: string[];
  metrics: AttendanceMetric[];
  summary: {
    minutes: string;
    unit: string;
    badge: string;
    formula: string;
  };
}

export const ATTENDANCE_FEATURE: {
  en: AttendanceFeatureContent;
  ar: AttendanceFeatureContent;
} = {
  en: {
    title: "Lateness you can explain to anyone",
    description:
      "Counted lateness is the time after scheduled start, minus the grace period your organization sets.",
    bullets: [
      "Six clear statuses: On time, Late, Absent, Partial, Excused, Pending review",
      "Reconnects never double-count time across tabs or devices",
      "Every correction needs a reason and lands in the audit log",
    ],
    metrics: [
      { label: "Scheduled start", value: "6:00 PM" },
      { label: "Grace (min)", value: "10" },
      { label: "First join", value: "6:15 PM" },
    ],
    summary: {
      minutes: "5",
      unit: "counted minutes",
      badge: "Late",
      formula: "Raw lateness 15 min – grace 10 min",
    },
  },
  ar: {
    title: "تأخير تقدر تشرحه لأي حد",
    description:
      "التأخير المحسوب هو الوقت بعد بداية الموعد المجدول، مطروحًا منه فترة السماح التي تحددها مؤسستك.",
    bullets: [
      "ست حالات واضحة: في الموعد، متأخر، غائب، جزئي، بعذر، قيد المراجعة",
      "إعادة الاتصال لا تحسب الوقت مرتين أبدًا عبر التبويبات أو الأجهزة",
      "كل تعديل يحتاج سبب ويتسجل في سجل المراجعة",
    ],
    metrics: [
      { label: "بداية الموعد", value: "6:00 م" },
      { label: "السماح (دقيقة)", value: "10" },
      { label: "أول انضمام", value: "6:15 م" },
    ],
    summary: {
      minutes: "5",
      unit: "دقائق محسوبة",
      badge: "متأخر",
      formula: "تأخير فعلي 15 دقيقة – سماح 10 دقائق",
    },
  },
};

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

interface RolesContent {
  title: string;
  subtitle: string;
  roles: RoleCardItem[];
}

export const ROLES_DATA: { en: RolesContent; ar: RolesContent } = {
  en: {
    title: "Everyone sees what their role allows",
    subtitle:
      "Permissions are checked on the server for every request — hiding a button is never the security.",
    roles: [
      {
        name: "Super admin",
        description:
          "Runs the platform, plans and health. Customer content access is audited.",
      },
      {
        name: "Organization admin",
        description:
          "Members, schedules, reports, Drive and links — for their own organization only.",
      },
      {
        name: "Mentor",
        description:
          "Own schedule, sessions and attendance. Records meetings when allowed.",
      },
      {
        name: "Student",
        description: "Joins permitted spaces, sees own schedule and attendance.",
      },
      {
        name: "Guest",
        description: "Limited room, time and features through a guest link.",
      },
    ] satisfies RoleCardItem[],
  },
  ar: {
    title: "كل شخص يشوف ما تسمح به صلاحياته",
    subtitle:
      "تُفحَص الصلاحيات على الخادم مع كل طلب — إخفاء زر ليس أمانًا أبدًا.",
    roles: [
      {
        name: "سوبر أدمن",
        description:
          "يدير المنصة والخطط وسلامة النظام. الوصول لمحتوى العملاء موثق ومراقب.",
      },
      {
        name: "أدمن المؤسسة",
        description:
          "الأعضاء والجداول والتقارير وDrive والروابط — لمؤسسته فقط.",
      },
      {
        name: "منتور",
        description:
          "جدوله وجلساته وحضوره. يسجل الاجتماعات عند السماح بذلك.",
      },
      {
        name: "طالب",
        description: "ينضم للمساحات المسموحة، ويشوف جدوله وحضوره فقط.",
      },
      {
        name: "ضيف",
        description: "غرفة ووقت ومميزات محدودة من خلال رابط ضيف.",
      },
    ] satisfies RoleCardItem[],
  },
};

export const PRICING_HEADER = {
  en: {
    title: "Priced per seat, billed simply",
    subtitle: "Every plan includes the virtual office, attendance and audit log.",
  },
  ar: {
    title: "تسعير لكل مقعد، وفوترة بسيطة",
    subtitle: "كل خطة تشمل المكتب الافتراضي والحضور وسجل المراجعة.",
  },
};

export const PRICING_PLANS: { en: PricingPlanItem[]; ar: PricingPlanItem[] } = {
  en: [
    {
      id: "starter",
      name: "Starter",
      subtitle: "For a single cohort getting started.",
      pricePerMon: "$0",
      pricePerYear: "$0",
      period: "/ seat / month",
      features: [
        "Up to 15 members",
        "1 workspace, 4 rooms",
        "Daily attendance report",
        "CSV export",
      ],
      ctaLabel: "Start free",
      ctaTo: "/auth/register-company",
    },
    {
      id: "academy",
      name: "Academy",
      subtitle: "For mentors and students across several teams.",
      badge: "Most teams",
      pricePerMon: "$8",
      pricePerYear: "$79",
      period: "/ seat / month",
      features: [
        "Unlimited members",
        "5 workspaces, unlimited rooms",
        "Weekly & monthly reports",
        "Google Drive recordings",
        "Guest & passwordless links",
      ],
      ctaLabel: "Start 14-day trial",
      ctaTo: "/auth/register-company",
      highlighted: true,
    },
    {
      id: "institution",
      name: "Institution",
      subtitle: "For schools and companies with compliance needs.",
      pricePerMon: "$14",
      pricePerYear: "$149",
      period: "/ seat / month",
      features: [
        "Everything in Academy",
        "Custom retention policies",
        "Advanced analytics",
        "Dedicated support",
      ],
      ctaLabel: "Talk to sales",
      ctaTo: "/help",
    },
  ],
  ar: [
    {
      id: "starter",
      name: "البداية",
      subtitle: "لدفعة لم تبدأ بعد.",
      pricePerMon: "$0",
      pricePerYear: "$0",
      period: "/ مقعد / شهر",
      features: [
        "حتى 15 عضو",
        "مساحة عمل واحدة، 4 غرف",
        "تقرير حضور يومي",
        "تصدير CSV",
      ],
      ctaLabel: "ابدأ مجانًا",
      ctaTo: "/auth/register-company",
    },
    {
      id: "academy",
      name: "الأكاديمية",
      subtitle: "للمنتورز والطلاب عبر عدة فرق.",
      badge: "اختيار أغلب الفرق",
      pricePerMon: "$8",
      pricePerYear: "$79",
      period: "/ مقعد / شهر",
      features: [
        "أعضاء غير محدودين",
        "5 مساحات عمل، غرف غير محدودة",
        "تقارير أسبوعية وشهرية",
        "تسجيلات Google Drive",
        "روابط الضيوف وبدون كلمة مرور",
      ],
      ctaLabel: "ابدأ تجربة 14 يوم",
      ctaTo: "/auth/register-company",
      highlighted: true,
    },
    {
      id: "institution",
      name: "المؤسسة",
      subtitle: "للمدارس والشركات ذات متطلبات الامتثال.",
      pricePerMon: "$14",
      pricePerYear: "$149",
      period: "/ مقعد / شهر",
      features: [
        "كل مميزات الأكاديمية",
        "سياسات احتفاظ مخصصة",
        "تحليلات متقدمة",
        "دعم مخصص",
      ],
      ctaLabel: "كلم المبيعات",
      ctaTo: "/help",
    },
  ],
};

export const FAQ_ITEMS: { en: FaqItem[]; ar: FaqItem[] } = {
  en: [
    {
      id: "schedule-present",
      question: "Does a schedule mark someone present?",
      answer:
        "No. Presence only comes from a verified join. A schedule alone never creates a present event.",
    },
    {
      id: "connected-vs-working",
      question: "Is connected time the same as working time?",
      answer:
        "No. Connected time reflects active presence in a room or session, while working and attendance rules apply your organization's defined schedule and grace settings.",
    },
    {
      id: "sign-in-methods",
      question: "How do people sign in?",
      answer:
        "Members sign in through their workspace accounts, while guests or invited participants use scoped, time-bound access links according to your security rules.",
    },
    {
      id: "org-isolation",
      question: "Can Organization A see Organization B?",
      answer:
        "No. Organization data, rooms, recordings, and attendance logs are isolated per organization with strict server-side permission checks.",
    },
  ],
  ar: [
    {
      id: "schedule-present",
      question: "هل يسجّل الجدول حضور أحد تلقائيًا؟",
      answer:
        "لا. يأتي الحضور فقط من انضمام موثّق. والجدول وحده لا يمكن أن ينشئ حدث حضور.",
    },
    {
      id: "connected-vs-working",
      question: "هل وقت الاتصال هو نفسه وقت العمل؟",
      answer:
        "لا. يعكس وقت الاتصال التواجد النشط في غرفة أو جلسة، بينما تُطبَّق قواعد العمل والحضور وفق جدول مؤسستك وإعدادات السماح المحددة.",
    },
    {
      id: "sign-in-methods",
      question: "كيف يسجّل المستخدمون دخولهم؟",
      answer:
        "يسجّل الأعضاء دخولهم عبر حسابات مساحة العمل، بينما يستخدم الضيوف أو المشاركون المدعوون روابط وصول محددة النطاق ومؤقتة وفق قواعد الأمان الخاصة بك.",
    },
    {
      id: "org-isolation",
      question: "هل مؤسسة أ تقدر تشوف مؤسسة ب؟",
      answer:
        "لا. بيانات المؤسسة والغرف والتسجيلات وسجلات الحضور معزولة لكل مؤسسة مع فحوصات صلاحيات صارمة على الخادم.",
    },
  ],
};

export const FAQ_HEADER = {
  en: {
    title: "Frequently asked questions",
    subtitle: "Everything you need to know about Cirvo.",
  },
  ar: {
    title: "الأسئلة الشائعة",
    subtitle: "كل ما تحتاج معرفته عن سيرفو.",
  },
};

interface TestimonialsContent {
  title: string;
  subtitle: string;
  items: TestimonialItem[];
}

export const TESTIMONIALS_DATA: {
  en: TestimonialsContent;
  ar: TestimonialsContent;
} = {
  en: {
    title: "What teams that moved to Cirvo say",
    subtitle: "From small bootcamps to academies with hundreds of students.",
    items: [
      {
        id: "mona-adel",
        quote:
          "We stopped chasing attendance sheets. The report is ready before the session ends.",
        author: "Mona Adel",
        role: "Program lead, Masar Bootcamp",
        initials: "MA",
        avatarBg: "bg-[#8b78f6]",
      },
      {
        id: "omar-haddad",
        quote:
          "Students like walking into the office more than any meeting. We feel like one team again.",
        author: "Omar Haddad",
        role: "Frontend mentor, Masar Bootcamp",
        initials: "OH",
        avatarBg: "bg-[#1947ba]",
      },
      {
        id: "laila-mansour",
        quote:
          "The grace period and audit log settle any attendance dispute in a minute.",
        author: "Laila Mansour",
        role: "Academy director, Qimma Tech",
        initials: "LM",
        avatarBg: "bg-[#8a430b]",
      },
      {
        id: "mariam-mansour",
        quote:
          "The grace period and audit log settle any attendance dispute in a minute.",
        author: "Mariam Mansour",
        role: "Academy director, Qimma Tech",
        initials: "MM",
        avatarBg: "bg-[#8a430b]",
      },
    ] satisfies TestimonialItem[],
  },
  ar: {
    title: "ماذا تقول الفرق التي انتقلت إلى سيرفو",
    subtitle: "من بوتكامبس صغيرة لأكاديميات فيها مئات الطلاب.",
    items: [
      {
        id: "mona-adel",
        quote:
          "توقّفنا عن ملاحقة كشوف الحضور. يكون التقرير جاهزًا قبل انتهاء الجلسة.",
        author: "منى عادل",
        role: "قائدة البرنامج، بوتكامب مسار",
        initials: "MA",
        avatarBg: "bg-[#8b78f6]",
      },
      {
        id: "omar-haddad",
        quote:
          "أصبح الطلاب يفضّلون دخول المكتب أكثر من أي اجتماع. شعرنا أننا فريق واحد من جديد.",
        author: "عمر حداد",
        role: "منتور فرونت إند، بوتكامب مسار",
        initials: "OH",
        avatarBg: "bg-[#1947ba]",
      },
      {
        id: "laila-mansour",
        quote:
          "فترة السماح وسجل المراجعة يحسمان أي خلاف على الحضور في دقيقة.",
        author: "ليلى منصور",
        role: "مديرة الأكاديمية، قمة تك",
        initials: "LM",
        avatarBg: "bg-[#8a430b]",
      },
      {
        id: "mariam-mansour",
        quote:
          "فترة السماح وسجل المراجعة يحسمان أي خلاف على الحضور في دقيقة.",
        author: "مريم منصور",
        role: "مديرة الأكاديمية، قمة تك",
        initials: "MM",
        avatarBg: "bg-[#8a430b]",
      },
    ] satisfies TestimonialItem[],
  },
};

export const EXPLORE_CARDS: { en: ExploreCardItem[]; ar: ExploreCardItem[] } = {
  en: [
    {
      id: "all-feature",
      title: "All features",
      description:
        "Virtual office, attendance, schedules, reports and recordings.",
      linkLabel: "See features",
      to: "/features",
      icon: "chart",
    },
    {
      id: "security-privacy",
      title: "Security & Privacy",
      description:
        "Organization isolation, server-side permissions and an immutable audit log.",
      linkLabel: "How we protect your data",
      to: "/security",
      icon: "shield",
    },
    {
      id: "help-center",
      title: "Help center",
      description: "Step-by-step guides for admins, mentors and students.",
      linkLabel: "Open the help center",
      to: "/help",
      icon: "help",
    },
  ],
  ar: [
    {
      id: "all-feature",
      title: "كل المميزات",
      description:
        "المكتب الافتراضي، الحضور، الجداول، التقارير والتسجيلات.",
      linkLabel: "شوف المميزات",
      to: "/features",
      icon: "chart",
    },
    {
      id: "security-privacy",
      title: "الأمان والخصوصية",
      description:
        "عزل المؤسسات، صلاحيات على السيرفر وسجل مراجعة غير قابل للتعديل.",
      linkLabel: "كيف نحمي بياناتك",
      to: "/security",
      icon: "shield",
    },
    {
      id: "help-center",
      title: "مركز المساعدة",
      description: "أدلة خطوة بخطوة للأدمن والمنتورز والطلاب.",
      linkLabel: "افتح مركز المساعدة",
      to: "/help",
      icon: "help",
    },
  ],
};

export const EXPLORE_HEADER = {
  en: {
    title: "Explore Cirvo",
    subtitle: "Dig deeper into what Cirvo can do for your team.",
  },
  ar: {
    title: "استكشف سيرفو",
    subtitle: "تعرّف على المزيد عما يمكن أن يقدّمه سيرفو لفريقك.",
  },
};

interface FinalCtaContent {
  title: string;
  subtitle: string;
  primaryCta: { label: string; to: string };
  secondaryCta: { label: string; to: string };
}

export const FINAL_CTA_BANNER: { en: FinalCtaContent; ar: FinalCtaContent } = {
  en: {
    title: "Open your office before tomorrow's first session",
    subtitle: "14 days free. No card. Bring your team in with a link.",
    primaryCta: {
      label: "Start free",
      to: "/auth/register-company",
    },
    secondaryCta: {
      label: "Compare plans",
      to: "/pricing",
    },
  },
  ar: {
    title: "افتح مكتبك قبل أول جلسة بكرة",
    subtitle: "14 يوم مجانًا. بدون بطاقة. ادخّل فريقك برابط.",
    primaryCta: {
      label: "ابدأ مجانًا",
      to: "/auth/register-company",
    },
    secondaryCta: {
      label: "قارن الخطط",
      to: "/pricing",
    },
  },
};

export const CARD_ICON_MAP: Record<
  ExploreCardIconType,
  { Icon: typeof TrendingUp; boxClass: string; iconClass: string }
> = {
  chart: {
    Icon: TrendingUp,
    boxClass: "bg-[#e7ecff] dark:bg-[#4356d6]/20",
    iconClass: "text-[#4356d6] dark:text-[#8b9aff]",
  },
  shield: {
    Icon: Shield,
    boxClass: "bg-[#ece8ff] dark:bg-[#6348e8]/20",
    iconClass: "text-[#6348e8] dark:text-[#a795ff]",
  },
  help: {
    Icon: HelpCircle,
    boxClass: "bg-[#e6f6ed] dark:bg-[#1b8a5a]/20",
    iconClass: "text-[#1b8a5a] dark:text-[#4ade80]",
  },
};

interface FooterColumn {
  heading: string;
  links: { label: string; to: string }[];
}

export const FOOTER_COLUMNS: { en: FooterColumn[]; ar: FooterColumn[] } = {
  en: [
    {
      heading: "Product",
      links: [
        { label: "Virtual office", to: "/features" },
        { label: "Attendance", to: "/features" },
        { label: "Recordings", to: "/features" },
        { label: "Pricing", to: "/pricing" },
      ],
    },
    {
      heading: "Company",
      links: [
        { label: "About", to: "/about" },
        { label: "Careers", to: "/about" },
        { label: "Contact", to: "/security/contact" },
      ],
    },
    {
      heading: "Legal",
      links: [
        { label: "Security", to: "/security" },
        { label: "Privacy", to: "/security" },
        { label: "Terms", to: "/security" },
      ],
    },
  ],
  ar: [
    {
      heading: "المنتج",
      links: [
        { label: "المكتب الافتراضي", to: "/features" },
        { label: "الحضور", to: "/features" },
        { label: "التسجيلات", to: "/features" },
        { label: "الأسعار", to: "/pricing" },
      ],
    },
    {
      heading: "الشركة",
      links: [
        { label: "من نحن", to: "/about" },
        { label: "الوظائف", to: "/about" },
        { label: "تواصل معنا", to: "/security/contact" },
      ],
    },
    {
      heading: "قانوني",
      links: [
        { label: "الأمان", to: "/security" },
        { label: "الخصوصية", to: "/security" },
        { label: "الشروط", to: "/security" },
      ],
    },
  ],
};

export const FOOTER_META = {
  en: {
    tagline:
      "The virtual office where presence is measured, not guessed.",
    copyright: "© 2026 Cirvo. All rights reserved.",
  },
  ar: {
    tagline: "المكتب الافتراضي الذي يُقاس فيه التواجد ولا يُخمَّن.",
    copyright: "© 2026 سيرفو. كل الحقوق محفوظة.",
  },
};
