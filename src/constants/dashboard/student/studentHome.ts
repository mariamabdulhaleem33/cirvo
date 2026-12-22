import type {
  HomeGreetingConfig,
  KpiCardItem,
  MentorNoteItem,
  NextSessionBannerConfig,
  RecordingItem,
  StudentScheduleItem,
} from "@/types/dashboard/home";

export const STUDENT_HOME_GREETING: HomeGreetingConfig = {
  title: "Hi Sara",
  subtitle: "Frontend cohort. Your mentor is Omar Haddad.",
};

export const STUDENT_NEXT_SESSION_BANNER: NextSessionBannerConfig = {
  eyebrow: "Your next session, in 25 min",
  title: "Frontend cohort, 6:00 PM – 10:00 PM",
  meta: "Studio A with Omar Haddad, 10 min grace",
};

export const STUDENT_HOME_KPIS: KpiCardItem[] = [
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
];

export const STUDENT_SCHEDULE_TODAY: StudentScheduleItem[] = [
  {
    id: "frontend-cohort",
    title: "Frontend cohort",
    meta: "6:00 PM – 10:00 PM, Studio A",
    status: "next",
    note: "Attendance counts from your first verified join. If your connection drops, just rejoin — time won't be counted twice.",
  },
];

export const STUDENT_MENTOR_NOTE: MentorNoteItem = {
  author: "Omar Haddad",
  initials: "OH",
  postedAt: "2 hours ago",
  body: "Today we'll review the dashboard project. Have the screen you'll present ready before 6.",
};

export const STUDENT_NEW_RECORDINGS: RecordingItem[] = [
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
];