import type {
  AttendanceContactRow,
  LiveOfficeMember,
  PunctualityDayBar,
  ReviewItem,
  TeamComparisonItem,
  TeamFilter,
  TeamKpiSnapshot,
} from "@/types/dashboard/admin/adminOverview";

export const OVERVIEW_META = {
  greeting: { en: "Good evening, Mona", ar: "مساء الخير يا منى" },
  dateLine: { en: "Tuesday, December 1, 2026", ar: "الثلاثاء، 1 ديسمبر 2026" },
  teams: ["all", "Frontend", "Backend", "UI/UX"] as TeamFilter[],
};

export const KPI_BY_TEAM: Record<TeamFilter, TeamKpiSnapshot> = {
  all: {
    presentNow: 11,
    expectedTotal: 14,
    onTime: 6,
    onTimeDeltaPct: 6,
    late: 4,
    lateDelta: 1,
    absent: 1,
    pendingReview: 1,
  },
  Frontend: {
    presentNow: 5,
    expectedTotal: 6,
    onTime: 3,
    onTimeDeltaPct: 8,
    late: 1,
    lateDelta: 0,
    absent: 1,
    pendingReview: 1,
  },
  Backend: {
    presentNow: 4,
    expectedTotal: 5,
    onTime: 2,
    onTimeDeltaPct: 4,
    late: 2,
    lateDelta: 1,
    absent: 0,
    pendingReview: 0,
  },
  "UI/UX": {
    presentNow: 2,
    expectedTotal: 3,
    onTime: 1,
    onTimeDeltaPct: 5,
    late: 1,
    lateDelta: 0,
    absent: 0,
    pendingReview: 0,
  },
};

export const ATTENDANCE_CONTACTS: AttendanceContactRow[] = [
  {
    id: "att-1",
    initials: "KS",
    avatarBg: "#fef3e6",
    avatarColor: "#c26a1a",
    name: "Karim Saeed",
    phone: "+1 202 555 0104",
    team: "Backend",
    bucket: "late",
    dateKey: "today",
  },
  {
    id: "att-2",
    initials: "SR",
    avatarBg: "#eef0ff",
    avatarColor: "#4f46e5",
    name: "Salma Reda",
    phone: "+1 202 555 0105",
    team: "Frontend",
    bucket: "absent",
    dateKey: "today",
  },
  {
    id: "att-3",
    initials: "DF",
    avatarBg: "#f3e8ff",
    avatarColor: "#7e22ce",
    name: "Dina Fouad",
    phone: "+1 202 555 0109",
    team: "UI/UX",
    bucket: "late",
    dateKey: "yesterday",
  },
];

export const PUNCTUALITY_14_DAYS: PunctualityDayBar[] = Array.from(
  { length: 14 },
  (_, idx) => {
    const late = idx % 2 === 0 ? 13 : 11;
    const absent = idx % 4 === 0 ? 9 : 7;
    const onTime = 100 - late - absent;

    return {
      dayLabel: `D${idx + 1}`,
      onTime,
      late,
      absent,
    };
  }
);

export const NEEDS_REVIEW_ITEMS: ReviewItem[] = [
  {
    id: "rev-1",
    initials: "LM",
    avatarBg: "#854d0e",
    avatarColor: "#ffffff",
    name: "Laila Mansour",
    badgeLabel: "Pending review",
    badgeBg: "#eef2ff",
    badgeColor: "#4f46e5",
    note: "Reconnected 4 times · 2h 30m confirmed",
    team: "Frontend",
  },
  {
    id: "rev-2",
    initials: "DF",
    avatarBg: "#7e22ce",
    avatarColor: "#ffffff",
    name: "Dina Fouad",
    badgeLabel: "Partial",
    badgeBg: "#f3e8ff",
    badgeColor: "#7e22ce",
    note: "Left 1h 40m early",
    team: "UI/UX",
  },
  {
    id: "rev-3",
    initials: "KS",
    avatarBg: "#b91c1c",
    avatarColor: "#ffffff",
    name: "Karim Saeed",
    badgeLabel: "Late",
    badgeBg: "#fef3c7",
    badgeColor: "#b45309",
    note: "Joined 15 min late, asked for correction",
    team: "Backend",
  },
  {
    id: "rev-4",
    initials: "SR",
    avatarBg: "#15803d",
    avatarColor: "#ffffff",
    name: "Salma Reda",
    badgeLabel: "Absent",
    badgeBg: "#fee2e2",
    badgeColor: "#b91c1c",
    note: "No join yet · window ends 10:30 PM",
    team: "Frontend",
  },
];

export const LIVE_OFFICE_MEMBERS: LiveOfficeMember[] = [
  {
    id: "live-1",
    initials: "OH",
    avatarBg: "#6366f1",
    avatarColor: "#ffffff",
    name: "Omar Haddad",
    room: "Studio A",
    statusText: "In a conversation",
    statusDotColor: "#b45309",
    team: "Frontend",
  },
  {
    id: "live-2",
    initials: "SN",
    avatarBg: "#2563eb",
    avatarColor: "#ffffff",
    name: "Sara Nabil",
    room: "Mentor desks",
    statusText: "Available",
    statusDotColor: "#15803d",
    team: "Frontend",
  },
{
    id: "live-3",
    initials: "YK",
    avatarBg: "#0284c7",
    avatarColor: "#ffffff",
    name: "Youssef Kamal",
    room: "Lounge",
    statusText: "Available",
    statusDotColor: "#15803d",
    team: "Backend",
  },
  {
    id: "live-4",
    initials: "NH",
    avatarBg: "#0f766e",
    avatarColor: "#ffffff",
    name: "Nour Hassan",
    room: "Lobby",
    statusText: "In a conversation",
    statusDotColor: "#b45309",
    team: "UI/UX",
  },
  {
    id: "live-5",
    initials: "HF",
    avatarBg: "#0369a1",
    avatarColor: "#ffffff",
    name: "Hany Fathy",
    room: "Studio A",
    statusText: "Available",
    statusDotColor: "#15803d",
    team: "Backend",
  },
  {
    id: "live-6",
    initials: "FA",
    avatarBg: "#9a3412",
    avatarColor: "#ffffff",
    name: "Farida Aly",
    room: "Mentor desks",
    statusText: "Available",
    statusDotColor: "#15803d",
    team: "UI/UX",
  },
];

export const TEAMS_COMPARED: TeamComparisonItem[] = [
  {
    team: "Frontend",
    punctualPct: 94,
    barGradient: "bg-[#4f46e5]",
  },
  {
    team: "Backend",
    punctualPct: 87,
    barGradient: "bg-[#2563eb]",
  },
  {
    team: "UI/UX",
    punctualPct: 91,
    barGradient: "bg-[#06b6d4] ",
  },
];