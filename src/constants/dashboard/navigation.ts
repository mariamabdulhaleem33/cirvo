import type { UserRole } from "@/types/auth";
import type { DashboardIconName, DashboardNavGroup, DashboardTopbarConfig } from "@/types/dashboard/navigation";
import {
  Calendar,
  DoorOpen,
  GraduationCap,
  Home,
  Link2,
  ListChecks,
  Map,
  MessageSquare,
  Receipt,
  Settings,
  ShieldCheck,
  TrendingUp,
  Users,
  Video,
} from "lucide-react";

export const DASHBOARD_NAV_BY_ROLE: Record<UserRole, DashboardNavGroup[]> = {
  admin: [
    {
      items: [
        { label: "Overview", to: "/admin/overview", icon: "overview" },
        { label: "Virtual office", to: "/admin/virtual-office", icon: "office" },
        { label: "Message", to: "/admin/messages", icon: "messages", badge: 3 },
      ],
    },
    {
      title: "Attendance",
      items: [
        {
          label: "Today's attendance",
          to: "/admin/attendance",
          icon: "attendance",
          badge: 4,
        },
        { label: "Schedules", to: "/admin/schedules", icon: "schedules" },
        { label: "Reports", to: "/admin/reports", icon: "reports" },
      ],
    },
    {
      title: "Workspace",
      items: [
        { label: "Members", to: "/admin/members", icon: "members" },
        { label: "Student", to: "/admin/students", icon: "students" },
        { label: "Rooms", to: "/admin/rooms", icon: "rooms" },
        { label: "Recording", to: "/admin/recordings", icon: "recordings" },
        {
          label: "Access Link",
          to: "/admin/access-links",
          icon: "access-links",
        },
      ],
    },
    {
      title: "Organization",
      items: [
        { label: "Audit log", to: "/admin/audit-log", icon: "audit-log" },
        { label: "Plan & Billing", to: "/admin/billing", icon: "billing" },
        { label: "Preferences", to: "/admin/settings", icon: "settings" },
      ],
    },
  ],

  mentor: [
    {
      items: [
        { label: "Home", to: "/mentor/home", icon: "overview" },
        { label: "Virtual office", to: "/mentor/virtual-office", icon: "office" },
        { label: "Message", to: "/mentor/messages", icon: "messages", badge: 2 },
      ],
    },
    {
      title: "My work",
      items: [
        { label: "My sessions", to: "/mentor/sessions", icon: "schedules" },
        {
          label: "Student attendance",
          to: "/mentor/student-attendance",
          icon: "attendance",
          badge: 2,
        },
        { label: "Recording", to: "/mentor/recordings", icon: "recordings" },
      ],
    },
    {
      title: "My account",
      items: [
        { label: "My attendance", to: "/mentor/my-attendance", icon: "reports" },
        { label: "Preferences", to: "/mentor/settings", icon: "settings" },
      ],
    },
  ],

  student: [
    {
      items: [
        { label: "Overview", to: "/student/home", icon: "overview" },
        { label: "Office", to: "/student/virtual-office", icon: "office" },
        { label: "Message", to: "/student/messages", icon: "messages", badge: 1 },
      ],
    },
    {
      title: "My studies",
      items: [
        { label: "My schedules", to: "/student/schedules", icon: "schedules" },
        {
          label: "My attendance",
          to: "/student/attendance",
          icon: "attendance",
        },
        { label: "Recording", to: "/student/recordings", icon: "recordings" },
      ],
    },
    {
      title: "My account",
      items: [
        { label: "Preferences", to: "/student/settings", icon: "settings" },
      ],
    },
  ],
};

export const DASHBOARD_TOPBAR_BY_ROLE: Record<UserRole, DashboardTopbarConfig> =
  {
    admin: {
      title: "Dashboard",
      subtitle: "Tuesday, November 24",
      showSearch: true,
      enterOfficeTo: "/admin/virtual-office",
    },
    mentor: {
      title: "My day",
      subtitle: "Good evening, Yusuf",
      showSearch: false,
      sessionChip: {
        label: "Your session · 6:00 PM",
        variant: "primary",
      },
      enterOfficeTo: "/mentor/virtual-office",
    },
    student: {
      title: "My day",
      subtitle: "Good evening, Nour",
      showSearch: false,
      sessionChip: {
        label: "Session starts in 12 min",
        variant: "warning",
      },
      enterOfficeTo: "/student/virtual-office",
    },
  };

  export const ICON_MAP: Record<DashboardIconName, typeof Home> = {
  overview: Home,
  office: Map,
  messages: MessageSquare,
  attendance: ListChecks,
  schedules: Calendar,
  reports: TrendingUp,
  members: Users,
  students: GraduationCap,
  rooms: DoorOpen,
  recordings: Video,
  "access-links": Link2,
  "audit-log": ShieldCheck,
  billing: Receipt,
  settings: Settings,
};
