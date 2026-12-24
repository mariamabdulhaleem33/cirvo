import type { AccessMiniRow, AttendanceTimelineItem, CirvoComparisonRowItem, DriveMiniRow, ScheduleFloatingBlock, UsualComparisonRowItem, VirtualRoomCard } from "@/types/landing";

interface FeaturesHeroContent {
  pill: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
}

export const FEATURES_HERO_DATA: { en: FeaturesHeroContent; ar: FeaturesHeroContent } = {
  en: {
    pill: "Features",
    title: "Everything your team needs to work together, in one place",
    subtitle:
      "A virtual office you move around in, attendance that counts itself, and recordings saved to Drive without anyone remembering.",
    imageSrc: "/images/features/cirvo-isometric-office.png",
    imageAlt: "Cirvo virtual office isometric floor plan",
  },
  ar: {
    pill: "المميزات",
    title: "كل ما يحتاجه فريقك للعمل معًا، في مكان واحد",
    subtitle:
      "مكتب افتراضي تتحرك فيه، وحضور يُحتسب تلقائيًا، وتسجيلات تُخزَّن في Drive دون أن يتذكّر أحد.",
    imageSrc: "/images/features/cirvo-isometric-office.png",
    imageAlt: "مخطط المكتب الافتراضي في سيرفو",
  },
};

interface SixPartsContent {
  heading: string;
  subheading: string;
  virtualOffice: {
    title: string;
    description: string;
    rooms: VirtualRoomCard[];
    footerAvatars: { initials: string; bg: string }[];
    footerSummary: string;
    demoLinkLabel: string;
    demoLinkTo: string;
  };
  smartAttendance: {
    title: string;
    subtitle: string;
    badge: string;
    rows: AttendanceTimelineItem[];
  };
  reports: {
    title: string;
    subtitle: string;
    metric: string;
    delta: string;
    caption: string;
    bars: number[];
  };
  schedules: {
    title: string;
    subtitle: string;
    blocks: ScheduleFloatingBlock[];
  };
  recordings: {
    title: string;
    subtitle: string;
    items: DriveMiniRow[];
  };
  accessLinks: {
    title: string;
    subtitle: string;
    items: AccessMiniRow[];
  };
}

const VIRTUAL_ROOMS_EN: VirtualRoomCard[] = [
  {
    id: "lobby",
    name: "Lobby",
    meta: "Public",
    badgeStyle: "dark",
    avatars: [
      { initials: "SA", bg: "bg-[#8b78f6]", ringPurple: false },
      { initials: "OM", bg: "bg-[#56b4c9]", ringPurple: false },
      { initials: "LK", bg: "bg-white text-[#334155] border border-[#e2e8f0]", ringPurple: false },
    ],
  },
  {
    id: "mentor-room-a",
    name: "Mentor Room A",
    meta: "Private",
    lockMeta: true,
    avatars: [],
    mentorPair: {
      leftLabel: "Yusuf, mentor",
      rightLabel: "Nour, student",
    },
  },
  {
    id: "lounge",
    name: "Lounge",
    meta: "Proximity audio",
    avatars: [
      { initials: "HM", bg: "bg-[#8b78f6]", ringPurple: true },
      { initials: "RJ", bg: "bg-[#fde68a] text-[#78350f]", ringPurple: true },
      { initials: "AD", bg: "bg-white text-[#334155] border border-[#e2e8f0]", ringPurple: false },
    ],
  },
  {
    id: "focus-room",
    name: "Focus room",
    meta: "Quiet",
    avatars: [
      { initials: "TZ", bg: "bg-[#67c3d0]", ringPurple: false },
      { initials: "MB", bg: "bg-[#e2e8f0] text-[#334155]", ringPurple: false },
    ],
  },
];

const VIRTUAL_ROOMS_AR: VirtualRoomCard[] = [
  {
    id: "lobby",
    name: "البهو",
    meta: "عام",
    badgeStyle: "dark",
    avatars: [
      { initials: "SA", bg: "bg-[#8b78f6]", ringPurple: false },
      { initials: "OM", bg: "bg-[#56b4c9]", ringPurple: false },
      { initials: "LK", bg: "bg-white text-[#334155] border border-[#e2e8f0]", ringPurple: false },
    ],
  },
  {
    id: "mentor-room-a",
    name: "غرفة المنتور A",
    meta: "خاص",
    lockMeta: true,
    avatars: [],
    mentorPair: {
      leftLabel: "يوسف، منتور",
      rightLabel: "نور، طالب",
    },
  },
  {
    id: "lounge",
    name: "الاستراحة",
    meta: "صوت بالقرب",
    avatars: [
      { initials: "HM", bg: "bg-[#8b78f6]", ringPurple: true },
      { initials: "RJ", bg: "bg-[#fde68a] text-[#78350f]", ringPurple: true },
      { initials: "AD", bg: "bg-white text-[#334155] border border-[#e2e8f0]", ringPurple: false },
    ],
  },
  {
    id: "focus-room",
    name: "غرفة التركيز",
    meta: "هادئة",
    avatars: [
      { initials: "TZ", bg: "bg-[#67c3d0]", ringPurple: false },
      { initials: "MB", bg: "bg-[#e2e8f0] text-[#334155]", ringPurple: false },
    ],
  },
];

export const SIX_PARTS_DATA: { en: SixPartsContent; ar: SixPartsContent } = {
  en: {
    heading: "Six parts that work together",
    subheading:
      "Each part feeds the next, so attendance and reports come from what really happened.",
    virtualOffice: {
      title: "Virtual office",
      description:
        "Rooms, desks and a lounge. Walk up to someone and audio and video start on their own; private rooms stay locked.",
      rooms: VIRTUAL_ROOMS_EN,
      footerAvatars: [
        { initials: "OH", bg: "bg-[#1947ba]" },
        { initials: "LM", bg: "bg-[#8a430b]" },
        { initials: "SN", bg: "bg-[#1e293b]" },
        { initials: "HF", bg: "bg-[#9a3412]" },
        { initials: "FA", bg: "bg-[#78350f]" },
      ],
      footerSummary: "14 online now, 2 talking in the Lobby",
      demoLinkLabel: "Walk around the demo",
      demoLinkTo: "/#workflow",
    },
    smartAttendance: {
      title: "Smart attendance",
      subtitle: "Every event becomes one clear status.",
      badge: "On Time",
      rows: [
        {
          id: "joined",
          label: "Joined",
          time: "6:07 PM",
          dotClass: "bg-[#16a34a]",
        },
        {
          id: "heartbeat",
          label: "Heartbeat confirmed",
          time: "7:00 PM",
          dotClass: "bg-[#2563eb]",
        },
        {
          id: "disconnected",
          label: "Disconnected",
          time: "7:20 PM",
          dotClass: "bg-[#dc2626]",
        },
        {
          id: "reconnected",
          label: "Reconnected, not double counted",
          time: "7:22 PM",
          dotClass: "bg-[#16a34a]",
        },
      ] satisfies AttendanceTimelineItem[],
    },
    reports: {
      title: "Reports",
      subtitle: "Daily, weekly and monthly, exportable to CSV.",
      metric: "93%",
      delta: "▲ 15%",
      caption: "Punctuality, last 8 weeks",
      bars: [28, 40, 56, 34, 58, 72, 86, 100],
    },
    schedules: {
      title: "Schedules",
      subtitle: "Days, hours, time zone and grace period.",
      blocks: [
        {
          id: "sun",
          day: "S",
          topClass: "top-1",
          heightClass: "h-8",
          colorClass: "bg-[#7c6cf6]",
        },
        {
          id: "sun-2",
          day: "S",
          topClass: "top-1",
          heightClass: "h-8",
          colorClass: "bg-[#7c6cf6]",
        },
        {
          id: "mon",
          day: "M",
          topClass: "top-3.5",
          heightClass: "h-5",
          colorClass: "bg-[#3b82f6]",
        },
        {
          id: "tue",
          day: "T",
          topClass: "top-7",
          heightClass: "h-9",
          colorClass: "bg-[#1e3a8a]",
        },
        {
          id: "wed",
          day: "W",
          topClass: "top-7",
          heightClass: "h-9",
          colorClass: "bg-[#1e3a8a]",
        },
        {
          id: "thu",
          day: "T",
          topClass: "top-4",
          heightClass: "h-4",
          colorClass: "bg-[#0f766e]",
        },
        {
          id: "fri",
          day: "F",
          topClass: "top-0",
          heightClass: "h-0",
          colorClass: "",
        },
      ] satisfies ScheduleFloatingBlock[],
    },
    recordings: {
      title: "Recordings to Drive",
      subtitle: "Uploads to your folder, with retries.",
      items: [
        {
          id: "standup",
          title: "Frontend standup",
          status: "Uploaded",
          statusType: "uploaded",
        },
        {
          id: "critique",
          title: "Design critique",
          status: "Uploading",
          statusType: "uploading",
          progress: 55,
        },
      ] satisfies DriveMiniRow[],
    },
    accessLinks: {
      title: "Access links",
      subtitle: "The right door, and only that door.",
      items: [
        {
          id: "private",
          title: "Private",
          meta: "sign-in required",
          icon: "lock",
        },
        {
          id: "guest",
          title: "Guest",
          meta: "expires Dec 8",
          icon: "globe",
        },
        {
          id: "passwordless",
          title: "Passwordless",
          meta: "single use",
          icon: "key",
        },
      ] satisfies AccessMiniRow[],
    },
  },
  ar: {
    heading: "ستة أجزاء تعمل معًا",
    subheading:
      "كل جزء يغذّي ما يليه، ليستند الحضور والتقارير إلى ما حدث فعليًا.",
    virtualOffice: {
      title: "المكتب الافتراضي",
      description:
        "غرف ومكاتب واستراحة. امشِ باتجاه أي شخص فيعمل الصوت والفيديو تلقائيًا؛ وتظل الغرف الخاصة مقفلة.",
      rooms: VIRTUAL_ROOMS_AR,
      footerAvatars: [
        { initials: "OH", bg: "bg-[#1947ba]" },
        { initials: "LM", bg: "bg-[#8a430b]" },
        { initials: "SN", bg: "bg-[#1e293b]" },
        { initials: "HF", bg: "bg-[#9a3412]" },
        { initials: "FA", bg: "bg-[#78350f]" },
      ],
      footerSummary: "14 متصلًا الآن، 2 يتحدثان في البهو",
      demoLinkLabel: "جرب الديمو",
      demoLinkTo: "/#workflow",
    },
    smartAttendance: {
      title: "الحضور الذكي",
      subtitle: "كل حدث يتحول لحالة واحدة واضحة.",
      badge: "في الموعد",
      rows: [
        {
          id: "joined",
          label: "انضم",
          time: "6:07 م",
          dotClass: "bg-[#16a34a]",
        },
        {
          id: "heartbeat",
          label: "تم تأكيد النبضة",
          time: "7:00 م",
          dotClass: "bg-[#2563eb]",
        },
        {
          id: "disconnected",
          label: "انقطع الاتصال",
          time: "7:20 م",
          dotClass: "bg-[#dc2626]",
        },
        {
          id: "reconnected",
          label: "أعاد الاتصال، بدون حساب مزدوج",
          time: "7:22 م",
          dotClass: "bg-[#16a34a]",
        },
      ] satisfies AttendanceTimelineItem[],
    },
    reports: {
      title: "التقارير",
      subtitle: "يومية وأسبوعية وشهرية، قابلة للتصدير CSV.",
      metric: "93%",
      delta: "▲ 15%",
      caption: "الالتزام بالمواعيد، آخر 8 أسابيع",
      bars: [28, 40, 56, 34, 58, 72, 86, 100],
    },
    schedules: {
      title: "الجداول",
      subtitle: "الأيام والساعات والمنطقة الزمنية وفترة السماح.",
      blocks: [
        {
          id: "sun",
          day: "ح",
          topClass: "top-1",
          heightClass: "h-8",
          colorClass: "bg-[#7c6cf6]",
        },
        {
          id: "sun-2",
          day: "ح",
          topClass: "top-1",
          heightClass: "h-8",
          colorClass: "bg-[#7c6cf6]",
        },
        {
          id: "mon",
          day: "ن",
          topClass: "top-3.5",
          heightClass: "h-5",
          colorClass: "bg-[#3b82f6]",
        },
        {
          id: "tue",
          day: "ث",
          topClass: "top-7",
          heightClass: "h-9",
          colorClass: "bg-[#1e3a8a]",
        },
        {
          id: "wed",
          day: "ر",
          topClass: "top-7",
          heightClass: "h-9",
          colorClass: "bg-[#1e3a8a]",
        },
        {
          id: "thu",
          day: "خ",
          topClass: "top-4",
          heightClass: "h-4",
          colorClass: "bg-[#0f766e]",
        },
        {
          id: "fri",
          day: "ج",
          topClass: "top-0",
          heightClass: "h-0",
          colorClass: "",
        },
      ] satisfies ScheduleFloatingBlock[],
    },
    recordings: {
      title: "التسجيلات إلى Drive",
      subtitle: "ترفع لمجلدك، مع إعادة المحاولة.",
      items: [
        {
          id: "standup",
          title: "اجتماع الفرونت إند",
          status: "تم الرفع",
          statusType: "uploaded",
        },
        {
          id: "critique",
          title: "مراجعة التصميم",
          status: "جارٍ الرفع",
          statusType: "uploading",
          progress: 55,
        },
      ] satisfies DriveMiniRow[],
    },
    accessLinks: {
      title: "روابط الوصول",
      subtitle: "الباب الصح، وبس الباب ده.",
      items: [
        {
          id: "private",
          title: "خاص",
          meta: "يتطلب تسجيل دخول",
          icon: "lock",
        },
        {
          id: "guest",
          title: "ضيف",
          meta: "ينتهي 8 ديسمبر",
          icon: "globe",
        },
        {
          id: "passwordless",
          title: "بدون كلمة مرور",
          meta: "استخدام واحد",
          icon: "key",
        },
      ] satisfies AccessMiniRow[],
    },
  },
};

interface DetailsComparisonContent {
  heading: string;
  subheading: string;
  usualSheet: {
    title: string;
    rows: UsualComparisonRowItem[];
  };
  withCirvo: {
    title: string;
    rows: CirvoComparisonRowItem[];
  };
}

export const DETAILS_COMPARISON_DATA: { en: DetailsComparisonContent; ar: DetailsComparisonContent } = {
  en: {
    heading: "The details that make a difference",
    subheading: "Small things that make the numbers in your reports worth trusting.",
    usualSheet: {
      title: "The usual attendance sheet",
      rows: [
        {
          id: "reconnects",
          label: "Reconnects",
          detail: "Two tabs or a dropped connection get counted twice.",
          icon: "link",
        },
        {
          id: "verification",
          label: "Verification window",
          detail: "Marked absent at 6:01 PM, before anyone had a chance to join.",
          icon: "clock",
        },
        {
          id: "corrections",
          label: "Corrections",
          detail: "Cells edited quietly, with no record of who or why.",
          icon: "shield",
        },
        {
          id: "measured",
          label: "What gets measured",
          detail: "One number labelled “hours worked”.",
          icon: "chart",
        },
      ] satisfies UsualComparisonRowItem[],
    },
    withCirvo: {
      title: "With Cirvo",
      rows: [
        {
          id: "reconnects",
          detail:
            "Counted once across tabs and devices, with disconnected time kept separate.",
        },
        {
          id: "verification",
          detail: "Absent only after the session and its verification window end.",
        },
        {
          id: "corrections",
          detail:
            "Every change needs a reason and lands in the audit log with the actor and time.",
        },
        {
          id: "measured",
          detail:
            "Connected time, idle time and audio/video participation, each shown honestly on its own.",
        },
      ] satisfies CirvoComparisonRowItem[],
    },
  },
  ar: {
    heading: "التفاصيل التي تصنع الفرق",
    subheading: "تفاصيل صغيرة تجعل الأرقام في تقاريرك جديرة بالثقة.",
    usualSheet: {
      title: "كشف الحضور التقليدي",
      rows: [
        {
          id: "reconnects",
          label: "إعادة الاتصال",
          detail: "يُحتسب وجود تبويبين أو انقطاع اتصال مرتين.",
          icon: "link",
        },
        {
          id: "verification",
          label: "نافذة التحقق",
          detail: "يُحتسب غائبًا الساعة 6:01، قبل أن تتاح لأحد فرصة الانضمام.",
          icon: "clock",
        },
        {
          id: "corrections",
          label: "التعديلات",
          detail: "خلايا تتعدل بصمت، دون سجل لمَن عدّل أو لماذا.",
          icon: "shield",
        },
        {
          id: "measured",
          label: "ما الذي يُقاس",
          detail: "رقم واحد متسمى “ساعات العمل”.",
          icon: "chart",
        },
      ] satisfies UsualComparisonRowItem[],
    },
    withCirvo: {
      title: "مع سيرفو",
      rows: [
        {
          id: "reconnects",
          detail:
            "يُحتسب مرة واحدة عبر التبويبات والأجهزة، مع فصل وقت الانقطاع.",
        },
        {
          id: "verification",
          detail: "يُسجَّل الغياب فقط بعد انتهاء الجلسة ونافذة التحقق الخاصة بها.",
        },
        {
          id: "corrections",
          detail:
            "كل تعديل يتطلب سببًا ويُسجَّل في سجل المراجعة مع اسم الشخص والوقت.",
        },
        {
          id: "measured",
          detail:
            "وقت الاتصال ووقت الخمول والمشاركة بالصوت/الفيديو، كلٌّ منها معروض بشفافية على حدة.",
        },
      ] satisfies CirvoComparisonRowItem[],
    },
  },
};
