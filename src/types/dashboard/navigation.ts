export type DashboardIconName =
  | "overview"
  | "office"
  | "messages"
  | "attendance"
  | "schedules"
  | "reports"
  | "members"
  | "teams"
  | "students"
  | "rooms"
  | "recordings"
  | "access-links"
  | "audit-log"
  | "billing"
  | "settings"
  | "platform-requests"
  | "platform-messages";

interface DashboardNavItem {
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
  enterOfficeTo?: string;
}
