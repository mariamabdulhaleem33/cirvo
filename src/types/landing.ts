export interface LandingNavItem {
  label: string;
  href: string;
}

export type RecordingStatusType = "uploaded" | "uploading" | "retrying";

export interface DriveRecordingItem {
  id: string;
  title: string;
  subtitle: string;
  statusLabel: string;
  statusType: RecordingStatusType;
  progress?: number;
}

export type AccessLinkIconType = "link" | "globe" | "user" | "lock";

export interface AccessLinkItem {
  id: string;
  title: string;
  subtitle: string;
  status: string;
  icon: AccessLinkIconType;
}

export interface RoleCardItem {
  name: string;
  description: string;
}

export interface PricingPlanItem {
  id: string;
  name: string;
  subtitle: string;
  badge?: string;
  price: string;
  period: string;
  features: string[];
  ctaLabel: string;
  ctaTo: string;
  highlighted?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  initials: string;
  avatarBg: string;
}

export type ExploreCardIconType = "chart" | "shield" | "help";

export interface ExploreCardItem {
  id: string;
  title: string;
  description: string;
  linkLabel: string;
  to: string;
  icon: ExploreCardIconType;
}