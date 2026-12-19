export type DashboardIconName =
  | "overview"
  | "office"
  | "messages"
  | "attendance"
  | "schedules"
  | "reports"
  | "members"
  | "students"
  | "rooms"
  | "recordings"
  | "access-links"
  | "audit-log"
  | "billing"
  | "settings";

export interface DashboardNavItem {
  label: string;
  to: string;
  icon: DashboardIconName;
  badge?: number;
}

export interface DashboardNavGroup {
  title?: string;
  items: DashboardNavItem[];
}

export interface DashboardTopbarConfig {
  title: string;
  subtitle: string;
  showSearch: boolean;
  sessionChip?: {
    label: string;
    variant: "warning" | "primary";
  };
  enterOfficeTo: string;
}