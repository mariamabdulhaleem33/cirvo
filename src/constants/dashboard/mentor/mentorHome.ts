import type {
  HomeGreetingConfig,
  KpiCardItem,
  MentorSessionItem,
  NextSessionBannerConfig,
  StudentFollowUpItem,
} from "@/types/dashboard/home";

export const MENTOR_HOME_GREETING: { en: HomeGreetingConfig; ar: HomeGreetingConfig } = {
  en: {
    title: "Good evening, Omar",
    subtitle: "You have 2 sessions today and 8 students in the Frontend cohort.",
  },
  ar: {
    title: "مساء الخير يا عمر",
    subtitle: "عندك جلستين النهاردة و٨ طلاب في دفعة الفرونت إند.",
  },
};

export const MENTOR_NEXT_SESSION_BANNER: {
  en: NextSessionBannerConfig;
  ar: NextSessionBannerConfig;
} = {
  en: {
    eyebrow: "Your next session, in 25 min",
    title: "Frontend cohort, 6:00 PM – 10:00 PM",
    meta: "Studio A, 8 students expected, 10 min grace",
  },
  ar: {
    eyebrow: "جلستك الجاية بعد ٢٥ دقيقة",
    title: "دفعة الفرونت إند، ٦:٠٠ مساءً – ١٠:٠٠ مساءً",
    meta: "استوديو A، متوقع ٨ طلاب، سماح ١٠ دقائق",
  },
};

export const MENTOR_HOME_KPIS: { en: KpiCardItem[]; ar: KpiCardItem[] } = {
  en: [
    {
      id: "present-now",
      label: "Your students present now",
      value: 5,
      caption: "of 8",
      tone: "success",
    },
    {
      id: "late-today",
      label: "Late today",
      value: 2,
      caption: "After grace",
      tone: "warning",
    },
    {
      id: "attendance-month",
      label: "Your attendance this month",
      value: "96%",
      caption: "Minimum 80%",
      tone: "success",
    },
    {
      id: "recordings-week",
      label: "This week's recordings",
      value: 3,
      caption: "Uploaded to Drive",
      tone: "muted",
    },
  ],
  ar: [
    {
      id: "present-now",
      label: "طلابك الموجودون الآن",
      value: 5,
      caption: "من ٨",
      tone: "success",
    },
    {
      id: "late-today",
      label: "المتأخرون اليوم",
      value: 2,
      caption: "بعد فترة السماح",
      tone: "warning",
    },
    {
      id: "attendance-month",
      label: "حضورك هذا الشهر",
      value: "96%",
      caption: "الحد الأدنى 80%",
      tone: "success",
    },
    {
      id: "recordings-week",
      label: "تسجيلات هذا الأسبوع",
      value: 3,
      caption: "مرفوعة على Drive",
      tone: "muted",
    },
  ],
};

export const MENTOR_TODAY_SESSIONS: { en: MentorSessionItem[]; ar: MentorSessionItem[] } = {
  en: [
    {
      id: "office-hours",
      title: "Office hours",
      meta: "2:00 PM – 4:00 PM, Mentor desks",
      status: "done",
    },
    {
      id: "frontend-cohort",
      title: "Frontend cohort",
      meta: "6:00 PM – 10:00 PM, Studio A",
      status: "next",
    },
  ],
  ar: [
    {
      id: "office-hours",
      title: "ساعات المكتب",
      meta: "٢:٠٠ ظهرًا – ٤:٠٠ عصرًا، مكاتب المنتورز",
      status: "done",
    },
    {
      id: "frontend-cohort",
      title: "دفعة الفرونت إند",
      meta: "٦:٠٠ مساءً – ١٠:٠٠ مساءً، استوديو A",
      status: "next",
    },
  ],
};

export const MENTOR_FOLLOW_UPS: { en: StudentFollowUpItem[]; ar: StudentFollowUpItem[] } = {
  en: [
    {
      id: "sara-nabil",
      name: "Sara Nabil",
      initials: "SN",
      reason: "Late 12 min twice this week",
      status: "late",
    },
    {
      id: "ziad-morsy",
      name: "Ziad Morsy",
      initials: "ZM",
      reason: "74% attendance, below the minimum",
      status: "below_minimum",
    },
    {
      id: "mariam-tarek",
      name: "Mariam Tarek",
      initials: "MT",
      reason: "Requested a review of Nov 28 attendance",
      status: "under_review",
    },
  ],
  ar: [
    {
      id: "sara-nabil",
      name: "Sara Nabil",
      initials: "SN",
      reason: "اتأخرت ١٢ دقيقة مرتين الأسبوع ده",
      status: "late",
    },
    {
      id: "ziad-morsy",
      name: "Ziad Morsy",
      initials: "ZM",
      reason: "حضوره 74%، أقل من الحد الأدنى",
      status: "below_minimum",
    },
    {
      id: "mariam-tarek",
      name: "Mariam Tarek",
      initials: "MT",
      reason: "طلبت مراجعة حضور ٢٨ نوفمبر",
      status: "under_review",
    },
  ],
};
