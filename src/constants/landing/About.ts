import type { AboutStatItem, PrincipleItem, TeamMemberItem } from "@/types/landing";

export const ABOUT_HERO_DATA = {
  pill: "About Cirvo",
  title: "Built so remote teams feel like they share one place",
  subtitle:
    "We started when we saw bootcamps and academies losing hours every week on attendance sheets nobody trusted.",
  stats: [
    {
      id: "organizations",
      value: "120+",
      label: "organizations use Cirvo",
    },
    {
      id: "users",
      value: "9,000+",
      label: "students and mentors",
    },
    {
      id: "hours",
      value: "4.2M",
      label: "connected hours measured",
    },
    {
      id: "uptime",
      value: "99.9%",
      label: "uptime",
    },
  ] satisfies AboutStatItem[],
};

export const OUR_STORY_DATA = {
  title: "Our story",
  paragraphs: [
    "In 2024 we ran an online bootcamp for 200 students. Every day we spent an hour matching meeting links against the attendance sheet, and the numbers still disagreed.",
    "So we built Cirvo: a virtual office people like walking into, with attendance that comes out of it by clear rules anyone can explain.",
  ],
  imageSrc: "/images/features/cirvo-isometric-office.png",
  imageAlt: "Cirvo virtual office isometric illustration",
};

export const OUR_PRINCIPLES_DATA = {
  heading: "What we believe",
  items: [
    {
      id: "honest-numbers",
      title: "Honest numbers",
      subtitle: "Numbers you can explain",
      icon: "shield",
      iconBgClass: "bg-[#eef2ff]",
      iconColorClass: "text-[#3b66f5]",
      headline: "We call connected time connected time,",
      headlineMuted: "not productivity.",
      productLabel: "In the product",
      productDescription:
        "In every report, connected, idle and audio/video time sit in separate columns, each with its rule.",
      bars: [
        {
          id: "connected",
          label: "Connected",
          percent: 65,
          colorClass: "bg-[#3b82f6]",
        },
        {
          id: "idle",
          label: "Idle",
          percent: 20,
          colorClass: "bg-[#94a3b8]",
        },
        {
          id: "av",
          label: "Audio / video",
          percent: 52,
          colorClass: "bg-[#06b6d4]",
        },
      ],
    },
    {
      id: "privacy-first",
      title: "Privacy first",
      subtitle: "Your data stays yours",
      icon: "lock",
      iconBgClass: "bg-[#ede9fe]",
      iconColorClass: "text-[#7c5dfa]",
      headline: "Attendance without surveillance,",
      headlineMuted: "built for trust.",
      productLabel: "In the product",
      productDescription:
        "Private rooms stay locked, recordings go straight to your own Drive, and every manual edit is logged.",
      bars: [
        {
          id: "owned",
          label: "Owned by you",
          percent: 100,
          colorClass: "bg-[#7c5dfa]",
        },
        {
          id: "tracking",
          label: "Hidden tracking",
          percent: 0,
          colorClass: "bg-[#94a3b8]",
        },
        {
          id: "audit",
          label: "Audit trail",
          percent: 90,
          colorClass: "bg-[#06b6d4]",
        },
      ],
    },
    {
      id: "real-simplicity",
      title: "Real simplicity",
      subtitle: "One button to start",
      icon: "star",
      iconBgClass: "bg-[#eef2ff]",
      iconColorClass: "text-[#3b66f5]",
      headline: "Walk in and talk,",
      headlineMuted: "no links to chase.",
      productLabel: "In the product",
      productDescription:
        "One shared office map replaces scattered meeting links, manual roll calls, and spreadsheet cleanup.",
      bars: [
        {
          id: "setup",
          label: "Setup time",
          percent: 25,
          colorClass: "bg-[#3b82f6]",
        },
        {
          id: "adoption",
          label: "Team adoption",
          percent: 94,
          colorClass: "bg-[#10b981]",
        },
        {
          id: "clicks",
          label: "Daily clicks",
          percent: 15,
          colorClass: "bg-[#06b6d4]",
        },
      ],
    },
  ] satisfies PrincipleItem[],
};

export const OUR_TEAM_DATA = {
  heading: "The team",
  members: [
    {
      id: "yasmin-fouad",
      initials: "YF",
      statusLabel: "Available. Studio A",
      statusTone: "available",
      name: "Yasmin Fouad",
      role: "Co-founder, CEO",
      bio: "Ran a 200-student bootcamp before building Cirvo.",
    },
    {
      id: "mohamed-rashad",
      initials: "MR",
      statusLabel: "Focusing. Focus room",
      statusTone: "focusing",
      name: "Mohamed Rashad",
      role: "Co-founder, CTO",
      bio: "Owns the attendance engine and its rules.",
    },
    {
      id: "heba-samy",
      initials: "HS",
      statusLabel: "Available. Lounge",
      statusTone: "available",
      name: "Heba Samy",
      role: "Head of design",
      bio: "Draws every room in the virtual office.",
    },
    {
      id: "khaled-nabil",
      initials: "KN",
      statusLabel: "In a call. Lobby",
      statusTone: "call",
      name: "Khaled Nabil",
      role: "Customer success",
      bio: "Onboards every new academy personally.",
    },
  ] satisfies TeamMemberItem[],
};