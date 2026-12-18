import type { HelpCategoryItem, MostReadArticleItem } from "@/types/landing";

export const HELP_HERO_DATA = {
  pill: "Security & privacy",
  title: "How can we help?",
  subtitle: "Search the guides or pick a topic below.",
  searchPlaceholder: "How do i change the grace period?",
  categories: [
    {
      id: "getting-started",
      title: "Getting started",
      description: "Create your organization and invite your team",
      articleCount: 8,
      icon: "star",
      iconBgClass: "bg-[#eef0ff]",
      iconColorClass: "text-[#6366f1]",
      keywords: ["organization", "invite", "setup", "onboarding"],
    },
    {
      id: "virtual-office",
      title: "Virtual office",
      description: "Rooms, audio, video and screen sharing",
      articleCount: 12,
      icon: "office",
      iconBgClass: "bg-[#e8f0fe]",
      iconColorClass: "text-[#2563eb]",
      keywords: ["rooms", "audio", "video", "screen", "livekit"],
    },
    {
      id: "attendance-lateness",
      title: "Attendance & lateness",
      description: "Statuses, grace period and corrections",
      articleCount: 10,
      icon: "attendance",
      iconBgClass: "bg-[#e6f0ff]",
      iconColorClass: "text-[#1d7afc]",
      keywords: ["grace period", "late", "status", "check-in", "corrections"],
    },
    {
      id: "reports",
      title: "Reports",
      description: "Reading reports and exporting",
      articleCount: 6,
      icon: "reports",
      iconBgClass: "bg-[#fef3e6]",
      iconColorClass: "text-[#c26a1a]",
      keywords: ["csv", "export", "weekly", "monthly", "analytics"],
    },
    {
      id: "recordings-drive",
      title: "Recordings & Drive",
      description: "Connecting and fixing uploads",
      articleCount: 7,
      icon: "drive",
      iconBgClass: "bg-[#e6f4ea]",
      iconColorClass: "text-[#1e8e3e]",
      keywords: ["google drive", "upload", "recording", "permissions"],
    },
    {
      id: "account-billing",
      title: "Account & billing",
      description: "Plans, payment and seats",
      articleCount: 9,
      icon: "billing",
      iconBgClass: "bg-[#fdecea]",
      iconColorClass: "text-[#d93025]",
      keywords: ["invoice", "subscription", "seats", "yearly", "monthly"],
    },
  ] satisfies HelpCategoryItem[],
};

export const MOST_READ_HELP_DATA = {
  heading: "Most read",
  articles: [
    {
      id: "counted-lateness",
      title: "How is counted lateness calculated?",
      categoryId: "attendance-lateness",
      summary:
        "Check-in time is compared against the session start plus your workspace grace period.",
    },
    {
      id: "pending-review-status",
      title: "Why does a student show “Pending review”?",
      categoryId: "attendance-lateness",
      summary:
        "Network drops, late joins, or manual edits trigger a review flag before final export.",
    },
    {
      id: "connect-google-drive",
      title: "Connecting Google Drive and picking a folder",
      categoryId: "recordings-drive",
      summary:
        "Authorize your organization Drive, select a target folder, and verify private link defaults.",
    },
    {
      id: "guest-link-speaker",
      title: "Creating a guest link for an outside speaker",
      categoryId: "virtual-office",
      summary:
        "Generate a scoped, time-limited room link without granting full workspace membership.",
    },
    {
      id: "forgot-password",
      title: "A student forget their password",
      categoryId: "account-billing",
      summary:
        "Use the one-time SMS reset code (expires in 5 minutes) or have an admin trigger a reset.",
    },
  ] satisfies MostReadArticleItem[],
  supportBanner: {
    title: "Still need help?",
    description: "Support replies during business hours.",
    ctaLabel: "Contact support",
    ctaTo: "/security/contact",
  },
};