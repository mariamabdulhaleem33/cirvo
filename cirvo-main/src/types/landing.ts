// Landing NavBar
export interface LandingNavItem {
  label: string;
  href: string;
}

// Home Page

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
  pricePerMon: string;
  pricePerYear: string;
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

//  Features
export interface RoomAvatarItem {
  initials: string;
  bg: string;
  ringPurple?: boolean;
}

export interface VirtualRoomCard {
  id: string;
  name: string;
  meta: string;
  badgeStyle?: "dark" | "plain";
  lockMeta?: boolean;
  avatars: RoomAvatarItem[];
  mentorPair?: {
    leftLabel: string;
    rightLabel: string;
  };
}

export interface AttendanceTimelineItem {
  id: string;
  label: string;
  time: string;
  dotClass: string;
}

export interface ScheduleFloatingBlock {
  id: string;
  day: string;
  topClass: string;
  heightClass: string;
  colorClass: string;
}

export interface DriveMiniRow {
  id: string;
  title: string;
  status: string;
  statusType: "uploaded" | "uploading";
  progress?: number;
}

export interface AccessMiniRow {
  id: string;
  title: string;
  meta: string;
  icon: "lock" | "globe" | "key";
}

export interface ComparisonRowItem {
  id: string;
  label: string;
  detail?: string;
}

export type UsualRowIconType = "link" | "clock" | "shield" | "chart";

export interface UsualComparisonRowItem {
  id: string;
  label: string;
  detail: string;
  icon: UsualRowIconType;
}

export interface CirvoComparisonRowItem {
  id: string;
  detail: string;
}

// About
export interface AboutStatItem {
  id: string;
  value: string;
  label: string;
}

export type PrincipleIconType = "shield" | "lock" | "star";

export interface PrincipleBarItem {
  id: string;
  label: string;
  percent: number;
  colorClass: string;
}

export interface PrincipleItem {
  id: string;
  title: string;
  subtitle: string;
  icon: PrincipleIconType;
  iconBgClass: string;
  iconColorClass: string;
  headline: string;
  headlineMuted?: string;
  productLabel: string;
  productDescription: string;
  bars: PrincipleBarItem[];
}

export type TeamStatusTone = "available" | "focusing" | "call";

export interface TeamMemberItem {
  id: string;
  initials: string;
  statusLabel: string;
  statusTone: TeamStatusTone;
  name: string;
  role: string;
  bio: string;
}

// Pricing
export type BillingCycle = "month" | "year";

export type ComparisonCellValue = string | "Included" | "Not listed";

export interface ComparisonRowItem {
  id: string;
  label: string;
  starter: ComparisonCellValue;
  academy: ComparisonCellValue;
  institution: ComparisonCellValue;
}

export interface ComparisonGroupItem {
  id: string;
  title: string;
  rows: ComparisonRowItem[];
}

//  Security
export type SecurityIconType =
  | "lock-key"
  | "shield"
  | "audit-log"
  | "drive"
  | "phone"
  | "retention";

export interface SecurityFeatureItem {
  id: string;
  title: string;
  description: string;
  icon: SecurityIconType;
  iconBgClass: string;
  iconColorClass: string;
}

export interface SecurityChecklistColumn {
  id: string;
  items: string[];
}

export type ContactInfoIconType = "mail" | "phone" | "clock" | "globe";

export interface ContactInfoCardItem {
  id: string;
  label: string;
  value: string;
  icon: ContactInfoIconType;
  iconBgClass: string;
  iconColorClass: string;
}

// Help
export type HelpCategoryIconType =
  | "star"
  | "office"
  | "attendance"
  | "reports"
  | "drive"
  | "billing";

export interface HelpCategoryItem {
  id: string;
  title: string;
  description: string;
  articleCount: number;
  icon: HelpCategoryIconType;
  iconBgClass: string;
  iconColorClass: string;
  keywords: string[];
}

export interface MostReadArticleItem {
  id: string;
  title: string;
  categoryId: string;
  summary: string;
}