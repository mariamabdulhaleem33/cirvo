import type { ContactInfoCardItem, SecurityChecklistColumn, SecurityFeatureItem } from "@/types/landing";

export const SECURITY_HERO_DATA = {
  pill: "Security & privacy",
  title: "Your data stays yours",
  subtitle:
    "Built from day one on organization isolation, server-side permissions and an audit log nobody can edit.",
  features: [
    {
      id: "organization-isolation",
      title: "Full organization isolation",
      description:
        "Every request checks the organization on the server. Guessing a record ID shows nothing.",
      icon: "lock-key",
      iconBgClass: "bg-[#eef0ff]",
      iconColorClass: "text-[#6366f1]",
    },
    {
      id: "server-side-permissions",
      title: "Server-side permissions",
      description:
        "Hiding a button is not security. Every action is checked by role.",
      icon: "shield",
      iconBgClass: "bg-[#e8f0fe]",
      iconColorClass: "text-[#2563eb]",
    },
    {
      id: "immutable-audit-log",
      title: "Immutable audit log",
      description:
        "Changes to attendance, roles and links are logged with who, when and why.",
      icon: "audit-log",
      iconBgClass: "bg-[#ede9fe]",
      iconColorClass: "text-[#7c5dfa]",
    },
    {
      id: "drive-recordings",
      title: "Recordings in your Drive",
      description:
        "Files go to your organization's folder, private links by default.",
      icon: "drive",
      iconBgClass: "bg-[#e6f4ea]",
      iconColorClass: "text-[#1e8e3e]",
    },
    {
      id: "phone-sign-in",
      title: "Phone sign-in",
      description:
        "12+ character passwords and one-time SMS reset codes that expire in 5 minutes.",
      icon: "phone",
      iconBgClass: "bg-[#fef3e6]",
      iconColorClass: "text-[#c26a1a]",
    },
    {
      id: "retention-policies",
      title: "Retention policies",
      description:
        "Choose how long data stays; it is deleted automatically and logged.",
      icon: "retention",
      iconBgClass: "bg-[#fdecea]",
      iconColorClass: "text-[#d93025]",
    },
  ] satisfies SecurityFeatureItem[],
};

export const HOW_WE_PROTECT_DATA = {
  heading: "How we protect data",
  columns: [
    {
      id: "encryption-and-auth",
      items: [
        "Encryption in transit (TLS 1.2+) and at rest",
        "Passwords stored with a strong hash, never as text",
        "Sessions revoked on every device when a password changes",
      ],
    },
    {
      id: "access-and-monitoring",
      items: [
        "One sign-in error for a wrong number or wrong password",
        "Attempt limits per number and per device",
        "Any staff access to customer data is logged",
      ],
    },
  ] satisfies SecurityChecklistColumn[],
  vulnerabilityBanner: {
    title: "Found a vulnerability?",
    description:
      "Send it to security@cirvo.app and we will respond within 48 hours.",
    email: "security@cirvo.app",
    ctaLabel: "Report an issue",
    ctaHref: "/security/contact",
  },
};

export const CONTACT_PAGE_DATA = {
  pill: "Contact",
  title: "Want to try Cirvo with your team? Talk to us",
  subtitle:
    "We reply within one business day. Need a live demo? We will book a time with you.",
  formTitle: "Send us a message",
  teamSizes: ["1-15", "16-50", "51-200", "200+"],
  countryCodes: [
    { code: "+20", label: "EG" },
    { code: "+966", label: "SA" },
    { code: "+971", label: "AE" },
  ],
  submitLabel: "Send message",
  infoCards: [
    {
      id: "email",
      label: "Email",
      value: "hello@cirvo.app",
      icon: "mail",
      iconBgClass: "bg-[#e8f0fe]",
      iconColorClass: "text-[#2563eb]",
    },
    {
      id: "phone",
      label: "Phone & WhatsApp",
      value: "+20 10 0000 1234",
      icon: "phone",
      iconBgClass: "bg-[#e8f0fe]",
      iconColorClass: "text-[#2563eb]",
    },
    {
      id: "hours",
      label: "Reply hours",
      value: "Sun – Thu, 9 AM – 6 PM",
      icon: "clock",
      iconBgClass: "bg-[#e8f0fe]",
      iconColorClass: "text-[#2563eb]",
    },
    {
      id: "office",
      label: "Office",
      value: "Cairo, Egypt",
      icon: "globe",
      iconBgClass: "bg-[#e8f0fe]",
      iconColorClass: "text-[#2563eb]",
    },
  ] satisfies ContactInfoCardItem[],
};