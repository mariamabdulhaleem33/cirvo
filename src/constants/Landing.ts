import type { AccessLinkIconType, AccessLinkItem, DriveRecordingItem, ExploreCardIconType, ExploreCardItem, FaqItem, LandingNavItem, PricingPlanItem, RecordingStatusType, RoleCardItem, TestimonialItem } from "@/types/landing";
import { Globe, HelpCircle, Link2, Lock, Shield, TrendingUp, User } from "lucide-react";

export const LANDING_NAV_ITEMS: LandingNavItem[] = [
  { label: "Home", href: "/home" },
  { label: "Features", href: "features" },
  { label: "About", href: "about" },
  { label: "Pricing", href: "pricing" },
  { label: "Security", href: "security" },
  { label: "Help", href: "help" },
];

export const HERO_DATA = {
  title: "The office your team walks into, and the attendance that proves it.",
  subtitle:
    "Cirvo is a virtual office where mentors and students move, talk and meet in one shared space — while every arrival, late minute and connected hour is measured and reported.",
  primaryCta: { label: "Create your office", to: "/auth/signup" },
  secondaryCta: { label: "Walk around the demo", to: "/demo" },
  joinedBadge: {
    title: "Sara joined Studio A",
    meta: "6:07 PM · on time (grace 10 min)",
  },
  recordingBadge: {
    title: "Recording uploaded",
    meta: "Saved to Google Drive · 48 min",
  },
};

export const TRUSTED_BY_ORGS = [
  "Nadeem Academy",
  "Orbit Labs",
  "Masar Bootcamp",
  "Qimma Tech",
  "Lumen School",
];

export const WORKFLOW_STEPS = [
  {
    step: "1",
    title: "Schedule",
    description: "Set days, hours, timezone and a grace period for each mentor and student.",
  },
  {
    step: "2",
    title: "Join",
    description: "Members sign in with their phone and walk into the virtual office.",
  },
  {
    step: "3",
    title: "Measure",
    description: "Joins, heartbeats, disconnects and breaks become verified connected time.",
  },
  {
    step: "4",
    title: "Report",
    description: "Daily, weekly and monthly reports per team, mentor and student, exportable to CSV.",
  },
];

export const ATTENDANCE_FEATURE = {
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
};

export const DRIVE_RECORDINGS_FEATURE = {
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
};

export const STATUS_STYLES: Record<
  RecordingStatusType,
  { badge: string; dot: string; bar?: string }
> = {
  uploaded: {
    badge: "bg-[#e7f7ef] text-[#178754]",
    dot: "bg-[#178754]",
  },
  uploading: {
    badge: "bg-[#ebf0ff] text-[#2855e8]",
    dot: "bg-[#2855e8]",
    bar: "bg-linear-to-r  from-[#4F3FE3] via-[#2952C6] to-[#0E7490]",
  },
  retrying: {
    badge: "bg-[#fbf1e8] text-[#c25917]",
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

export const ACCESS_LINKS_FEATURE = {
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
};

export const ROLES_DATA = {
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
      description:
        "Joins permitted spaces, sees own schedule and attendance.",
    },
    {
      name: "Guest",
      description:
        "Limited room, time and features through a guest link.",
    },
  ] satisfies RoleCardItem[],
};

export const PRICING_HEADER = {
  title: "Priced per seat, billed simply",
  subtitle: "Every plan includes the virtual office, attendance and audit log.",
};


export const PRICING_PLANS: PricingPlanItem[] = [
  {
    id: "starter",
    name: "Starter",
    subtitle: "For a single cohort getting started.",
    price: "$0",
    period: "/ seat / month",
    features: [
      "Up to 15 members",
      "1 workspace, 4 rooms",
      "Daily attendance report",
      "CSV export",
    ],
    ctaLabel: "Start free",
    ctaTo: "/auth/signup",
  },
  {
    id: "academy",
    name: "Academy",
    subtitle: "For mentors and students across several teams.",
    badge: "Most teams",
    price: "$8",
    period: "/ seat / month",
    features: [
      "Unlimited members",
      "5 workspaces, unlimited rooms",
      "Weekly & monthly reports",
      "Google Drive recordings",
      "Guest & passwordless links",
    ],
    ctaLabel: "Start 14-day terial",
    ctaTo: "/auth/signup",
    highlighted: true,
  },
  {
    id: "institution",
    name: "Institution",
    subtitle: "For schools and companies with compliance needs.",
    price: "$14",
    period: "/ seat / month",
    features: [
      "Everything in Academy",
      "Custom retention policies",
      "Advanced analytics",
      "Dedicated support",
    ],
    ctaLabel: "Talks to sales",
    ctaTo: "/help",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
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
];

export const TESTIMONIALS_DATA = {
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
      id: "laila-mansour",
      quote:
        "The grace period and audit log settle any attendance dispute in a minute.",
      author: "Laila Mansour",
      role: "Academy director, Qimma Tech",
      initials: "LM",
      avatarBg: "bg-[#8a430b]",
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
    
  ] satisfies TestimonialItem[],
};

export const EXPLORE_CARDS: ExploreCardItem[] = [
  {
    id: "all-feature",
    title: "All feature",
    description:
      "Virtual office, attendance, schedules, reports and recordings.",
    linkLabel: "See feature",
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
    description:
      "Step-by-step guides for admins, mentors and students.",
    linkLabel: "Open the help center",
    to: "/help",
    icon: "help",
  },
];

export const FINAL_CTA_BANNER = {
  title: "Open your office before tomorrow's first session",
  subtitle: "14 days free. No card. Bring your team in with a link.",
  primaryCta: {
    label: "Start free",
    to: "/auth/signup",
  },
  secondaryCta: {
    label: "Compare plance",
    to: "/#pricing",
  },
};

export const CARD_ICON_MAP: Record<
  ExploreCardIconType,
  { Icon: typeof TrendingUp; boxClass: string; iconClass: string }
> = {
  chart: {
    Icon: TrendingUp,
    boxClass: "bg-[#e7ecff]",
    iconClass: "text-[#4356d6]",
  },
  shield: {
    Icon: Shield,
    boxClass: "bg-[#ece8ff]",
    iconClass: "text-[#6348e8]",
  },
  help: {
    Icon: HelpCircle,
    boxClass: "bg-[#e6f6ed]",
    iconClass: "text-[#1b8a5a]",
  },
};

export const FOOTER_COLUMNS = [
  {
    heading: "Product",
    links: [
      { label: "Virtual office", to: "#" },
      { label: "Attendance", to: "#" },
      { label: "Recordings", to: "#" },
      { label: "Pricing", to: "#" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", to: "/about" },
      { label: "Careers", to: "#" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Security", to: "/security" },
      { label: "Privacy", to: "#" },
      { label: "Terms", to: "#" },
    ],
  },
];