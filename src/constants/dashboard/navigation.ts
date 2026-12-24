import type { UserRole } from "@/types/auth";
import type { DashboardIconName, DashboardNavGroup, DashboardTopbarConfig } from "@/types/dashboard/navigation";
import {
  Building2,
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
  UsersRound,
  Video,
} from "lucide-react";

export const DASHBOARD_NAV_BY_ROLE: Record<
  UserRole,
  { en: DashboardNavGroup[]; ar: DashboardNavGroup[] }
> = {
  admin: {
    en: [
      {
        items: [
          { label: "Overview", to: "/admin/overview", icon: "overview" },
          { label: "Virtual office", to: "/admin/virtual-office", icon: "office" },
          { label: "Messages", to: "/admin/messages", icon: "messages", badge: 3 },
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
          { label: "Teams", to: "/admin/teams", icon: "teams" },
          { label: "Students", to: "/admin/students", icon: "students" },
          { label: "Rooms", to: "/admin/rooms", icon: "rooms" },
          { label: "Recordings", to: "/admin/recordings", icon: "recordings" },
          {
            label: "Access links",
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
    ar: [
      {
        items: [
          { label: "نظرة عامة", to: "/admin/overview", icon: "overview" },
          { label: "المكتب الافتراضي", to: "/admin/virtual-office", icon: "office" },
          { label: "الرسائل", to: "/admin/messages", icon: "messages", badge: 3 },
        ],
      },
      {
        title: "الحضور",
        items: [
          {
            label: "حضور اليوم",
            to: "/admin/attendance",
            icon: "attendance",
            badge: 4,
          },
          { label: "الجداول", to: "/admin/schedules", icon: "schedules" },
          { label: "التقارير", to: "/admin/reports", icon: "reports" },
        ],
      },
      {
        title: "مساحة العمل",
        items: [
          { label: "الأعضاء", to: "/admin/members", icon: "members" },
          { label: "الفرق", to: "/admin/teams", icon: "teams" },
          { label: "الطلاب", to: "/admin/students", icon: "students" },
          { label: "الغرف", to: "/admin/rooms", icon: "rooms" },
          { label: "التسجيلات", to: "/admin/recordings", icon: "recordings" },
          {
            label: "روابط الوصول",
            to: "/admin/access-links",
            icon: "access-links",
          },
        ],
      },
      {
        title: "المؤسسة",
        items: [
          { label: "سجل المراجعة", to: "/admin/audit-log", icon: "audit-log" },
          { label: "الخطة والفوترة", to: "/admin/billing", icon: "billing" },
          { label: "التفضيلات", to: "/admin/settings", icon: "settings" },
        ],
      },
    ],
  },

  mentor: {
    en: [
      {
        items: [
          { label: "Home", to: "/mentor/home", icon: "overview" },
          { label: "Virtual office", to: "/mentor/virtual-office", icon: "office" },
          { label: "Messages", to: "/mentor/messages", icon: "messages", badge: 2 },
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
          { label: "Recordings", to: "/mentor/recordings", icon: "recordings" },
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
    ar: [
      {
        items: [
          { label: "الرئيسية", to: "/mentor/home", icon: "overview" },
          { label: "المكتب الافتراضي", to: "/mentor/virtual-office", icon: "office" },
          { label: "الرسائل", to: "/mentor/messages", icon: "messages", badge: 2 },
        ],
      },
      {
        title: "شغلي",
        items: [
          { label: "جلساتي", to: "/mentor/sessions", icon: "schedules" },
          {
            label: "حضور الطلاب",
            to: "/mentor/student-attendance",
            icon: "attendance",
            badge: 2,
          },
          { label: "التسجيلات", to: "/mentor/recordings", icon: "recordings" },
        ],
      },
      {
        title: "حسابي",
        items: [
          { label: "حضوري", to: "/mentor/my-attendance", icon: "reports" },
          { label: "التفضيلات", to: "/mentor/settings", icon: "settings" },
        ],
      },
    ],
  },

  student: {
    en: [
      {
        items: [
          { label: "Overview", to: "/student/home", icon: "overview" },
          { label: "Office", to: "/student/virtual-office", icon: "office" },
          { label: "Messages", to: "/student/messages", icon: "messages", badge: 1 },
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
          { label: "Recordings", to: "/student/recordings", icon: "recordings" },
        ],
      },
      {
        title: "My account",
        items: [
          { label: "Preferences", to: "/student/settings", icon: "settings" },
        ],
      },
    ],
    ar: [
      {
        items: [
          { label: "نظرة عامة", to: "/student/home", icon: "overview" },
          { label: "المكتب", to: "/student/virtual-office", icon: "office" },
          { label: "الرسائل", to: "/student/messages", icon: "messages", badge: 1 },
        ],
      },
      {
        title: "دراستي",
        items: [
          { label: "جداولي", to: "/student/schedules", icon: "schedules" },
          {
            label: "حضوري",
            to: "/student/attendance",
            icon: "attendance",
          },
          { label: "التسجيلات", to: "/student/recordings", icon: "recordings" },
        ],
      },
      {
        title: "حسابي",
        items: [
          { label: "التفضيلات", to: "/student/settings", icon: "settings" },
        ],
      },
    ],
  },
  platform: {
    en: [
      {
        items: [
          {
            label: "Company requests",
            to: "/platform/requests",
            icon: "platform-requests",
          },
        ],
      },
    ],
    ar: [
      {
        items: [
          {
            label: "طلبات الشركات",
            to: "/platform/requests",
            icon: "platform-requests",
          },
        ],
      },
    ],
  },
};

export const DASHBOARD_TOPBAR_BY_ROLE: Record<
  UserRole,
  { en: DashboardTopbarConfig; ar: DashboardTopbarConfig }
> = {
  admin: {
    en: {
      title: "Dashboard",
      subtitle: "Tuesday, November 24",
      showSearch: true,
      enterOfficeTo: "/admin/virtual-office",
    },
    ar: {
      title: "لوحة التحكم",
      subtitle: "الثلاثاء، 24 نوفمبر",
      showSearch: true,
      enterOfficeTo: "/admin/virtual-office",
    },
  },
  mentor: {
    en: {
      title: "My day",
      subtitle: "Good evening, Yusuf",
      showSearch: false,
      sessionChip: {
        label: "Your session · 6:00 PM",
        variant: "primary",
      },
      enterOfficeTo: "/mentor/virtual-office",
    },
    ar: {
      title: "يومي",
      subtitle: "مساء الخير يا يوسف",
      showSearch: false,
      sessionChip: {
        label: "جلستك · 6:00 م",
        variant: "primary",
      },
      enterOfficeTo: "/mentor/virtual-office",
    },
  },
  student: {
    en: {
      title: "My day",
      subtitle: "Good evening, Nour",
      showSearch: false,
      sessionChip: {
        label: "Session starts in 12 min",
        variant: "warning",
      },
      enterOfficeTo: "/student/virtual-office",
    },
    ar: {
      title: "يومي",
      subtitle: "مساء الخير يا نور",
      showSearch: false,
      sessionChip: {
        label: "الجلسة تبدأ خلال 12 دقيقة",
        variant: "warning",
      },
      enterOfficeTo: "/student/virtual-office",
    },
  },
  platform: {
    en: {
      title: "Platform admin",
      subtitle: "Company requests",
      showSearch: false,
    },
    ar: {
      title: "إدارة المنصة",
      subtitle: "طلبات الشركات",
      showSearch: false,
    },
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
  teams: UsersRound,
  students: GraduationCap,
  rooms: DoorOpen,
  recordings: Video,
  "access-links": Link2,
  "audit-log": ShieldCheck,
  billing: Receipt,
  settings: Settings,
  "platform-requests": Building2,
};
