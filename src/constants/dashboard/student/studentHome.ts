import type {
  HomeGreetingConfig,
  KpiCardItem,
  MentorNoteItem,
  NextSessionBannerConfig,
  RecordingItem,
  StudentScheduleItem,
} from "@/types/dashboard/home";

export const STUDENT_HOME_GREETING: { en: HomeGreetingConfig; ar: HomeGreetingConfig } = {
  en: {
    title: "Hi Sara",
    subtitle: "Frontend cohort. Your mentor is Omar Haddad.",
  },
  ar: {
    title: "أهلًا يا سارة",
    subtitle: "دفعة الفرونت إند. المنتور بتاعك عمر حداد.",
  },
};

export const STUDENT_NEXT_SESSION_BANNER: {
  en: NextSessionBannerConfig;
  ar: NextSessionBannerConfig;
} = {
  en: {
    eyebrow: "Your next session, in 25 min",
    title: "Frontend cohort, 6:00 PM – 10:00 PM",
    meta: "Studio A with Omar Haddad, 10 min grace",
  },
  ar: {
    eyebrow: "جلستك الجاية بعد ٢٥ دقيقة",
    title: "دفعة الفرونت إند، ٦:٠٠ مساءً – ١٠:٠٠ مساءً",
    meta: "استوديو A مع عمر حداد، سماح ١٠ دقائق",
  },
};

export const STUDENT_HOME_KPIS: { en: KpiCardItem[]; ar: KpiCardItem[] } = {
  en: [
    {
      id: "attendance-rate",
      label: "My attendance rate",
      value: "92%",
      caption: "Above the 80% minimum",
      featured: true,
    },
    {
      id: "times-late",
      label: "Times late",
      value: 2,
      caption: "This month",
      tone: "warning",
    },
    {
      id: "connected-hours",
      label: "Connected hours",
      value: "71h",
      caption: "of 76h scheduled",
      tone: "muted",
    },
    {
      id: "sessions-left",
      label: "Sessions left this week",
      value: 3,
      caption: "Remaining",
      tone: "default",
    },
  ],
  ar: [
    {
      id: "attendance-rate",
      label: "نسبة حضوري",
      value: "92%",
      caption: "أعلى من الحد الأدنى 80%",
      featured: true,
    },
    {
      id: "times-late",
      label: "مرات التأخير",
      value: 2,
      caption: "هذا الشهر",
      tone: "warning",
    },
    {
      id: "connected-hours",
      label: "ساعات الاتصال",
      value: "71h",
      caption: "من 76h مجدولة",
      tone: "muted",
    },
    {
      id: "sessions-left",
      label: "الجلسات المتبقية هذا الأسبوع",
      value: 3,
      caption: "متبقية",
      tone: "default",
    },
  ],
};

export const STUDENT_SCHEDULE_TODAY: {
  en: StudentScheduleItem[];
  ar: StudentScheduleItem[];
} = {
  en: [
    {
      id: "frontend-cohort",
      title: "Frontend cohort",
      meta: "6:00 PM – 10:00 PM, Studio A",
      status: "next",
      note: "Attendance counts from your first verified join. If your connection drops, just rejoin — time won't be counted twice.",
    },
  ],
  ar: [
    {
      id: "frontend-cohort",
      title: "دفعة الفرونت إند",
      meta: "٦:٠٠ مساءً – ١٠:٠٠ مساءً، استوديو A",
      status: "next",
      note: "الحضور بيتحسب من أول دخول موثق. لو الاتصال قطع، ارجع تاني عادي — الوقت مش هيتحسب مرتين.",
    },
  ],
};

export const STUDENT_MENTOR_NOTE: { en: MentorNoteItem; ar: MentorNoteItem } = {
  en: {
    author: "Omar Haddad",
    initials: "OH",
    postedAt: "2 hours ago",
    body: "Today we'll review the dashboard project. Have the screen you'll present ready before 6.",
  },
  ar: {
    author: "Omar Haddad",
    initials: "OH",
    postedAt: "منذ ساعتين",
    body: "النهاردة هنراجع مشروع الداشبورد. جهز الشاشة اللي هتعرضها قبل الساعة ٦.",
  },
};

export const STUDENT_NEW_RECORDINGS: { en: RecordingItem[]; ar: RecordingItem[] } = {
  en: [
    {
      id: "rec-nov-29",
      title: "Frontend cohort, Nov 29",
      duration: "4h",
    },
    {
      id: "rec-nov-28",
      title: "Frontend cohort, Nov 28",
      duration: "3h 50m",
    },
  ],
  ar: [
    {
      id: "rec-nov-29",
      title: "دفعة الفرونت إند، ٢٩ نوفمبر",
      duration: "4h",
    },
    {
      id: "rec-nov-28",
      title: "دفعة الفرونت إند، ٢٨ نوفمبر",
      duration: "3h 50m",
    },
  ],
};
