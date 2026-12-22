import type {
  HomeGreetingConfig,
  KpiCardItem,
  MentorSessionItem,
  NextSessionBannerConfig,
  StudentFollowUpItem,
} from "@/types/dashboard/home";

export const MENTOR_HOME_GREETING: HomeGreetingConfig = {
  title: "Good evening, Omar",
  subtitle: "You have 2 sessions today and 8 students in the Frontend cohort.",
};

export const MENTOR_NEXT_SESSION_BANNER: NextSessionBannerConfig = {
  eyebrow: "Your next session, in 25 min",
  title: "Frontend cohort, 6:00 PM – 10:00 PM",
  meta: "Studio A, 8 students expected, 10 min grace",
};

export const MENTOR_HOME_KPIS: KpiCardItem[] = [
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
];

export const MENTOR_TODAY_SESSIONS: MentorSessionItem[] = [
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
];

export const MENTOR_FOLLOW_UPS: StudentFollowUpItem[] = [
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
];