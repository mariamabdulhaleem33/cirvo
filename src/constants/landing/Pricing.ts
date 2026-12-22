import type { BillingCycle, ComparisonGroupItem } from "@/types/landing";

interface PricingOverviewContent {
  heading: string;
  subheading: string;
  billingOptions: { id: BillingCycle; label: string }[];
}

export const PRICING_OVERVIEW_DATA: { en: PricingOverviewContent; ar: PricingOverviewContent } = {
  en: {
    heading: "Priced per seat, billed simply",
    subheading:
      "Every plan includes the virtual office, attendance and audit log.",
    billingOptions: [
      { id: "month" as BillingCycle, label: "Monthly" },
      { id: "year" as BillingCycle, label: "Yearly · 2 months free" },
    ],
  },
  ar: {
    heading: "تسعير لكل مقعد، وفوترة بسيطة",
    subheading:
      "كل خطة بتشمل المكتب الافتراضي والحضور وسجل المراجعة.",
    billingOptions: [
      { id: "month" as BillingCycle, label: "شهري" },
      { id: "year" as BillingCycle, label: "سنوي · شهرين مجانًا" },
    ],
  },
};

interface ComparePlansColumn {
  id: string;
  name: string;
  badge?: string;
  priceLabel: string;
  highlighted: boolean;
}

interface ComparePlansContent {
  heading: string;
  subheading: string;
  firstColumnTitle: string;
  firstColumnSubtitle: string;
  columns: ComparePlansColumn[];
  groups: ComparisonGroupItem[];
  footnote: string;
}

export const COMPARE_PLANS_DATA: { en: ComparePlansContent; ar: ComparePlansContent } = {
  en: {
    heading: "Compare plans in detail",
    subheading:
      "Compare limits and included features. Prices shown are for monthly billing.",
    firstColumnTitle: "Plan features",
    firstColumnSubtitle: "Monthly billing",
    columns: [
      {
        id: "starter",
        name: "Starter",
        priceLabel: "$0 / seat / month",
        highlighted: false,
      },
      {
        id: "academy",
        name: "Academy",
        badge: "Most teams",
        priceLabel: "$8 / seat / month",
        highlighted: true,
      },
      {
        id: "institution",
        name: "Institution",
        priceLabel: "$14 / seat / month",
        highlighted: false,
      },
    ],
    groups: [
      {
        id: "workspace-members",
        title: "Workspace & members",
        rows: [
          {
            id: "members",
            label: "Members",
            starter: "Up to 15",
            academy: "Unlimited",
            institution: "Unlimited",
          },
          {
            id: "workspaces",
            label: "Workspaces",
            starter: "1",
            academy: "5",
            institution: "5",
          },
          {
            id: "rooms",
            label: "Rooms",
            starter: "4",
            academy: "Unlimited",
            institution: "Unlimited",
          },
          {
            id: "virtual-office",
            label: "Virtual office",
            starter: "Included",
            academy: "Included",
            institution: "Included",
          },
          {
            id: "attendance-tracking",
            label: "Attendance tracking",
            starter: "Included",
            academy: "Included",
            institution: "Included",
          },
          {
            id: "audit-log",
            label: "Audit log",
            starter: "Included",
            academy: "Included",
            institution: "Included",
          },
        ],
      },
      {
        id: "reporting-recordings",
        title: "Reporting & recordings",
        rows: [
          {
            id: "attendance-reports",
            label: "Attendance reports",
            starter: "Daily",
            academy: "Weekly & monthly",
            institution: "Weekly & monthly",
          },
          {
            id: "csv-export",
            label: "CSV export",
            starter: "Included",
            academy: "Not listed",
            institution: "Not listed",
          },
          {
            id: "google-drive-recordings",
            label: "Google Drive recordings",
            starter: "Not listed",
            academy: "Included",
            institution: "Included",
          },
        ],
      },
      {
        id: "access-governance-support",
        title: "Access, governance & support",
        rows: [
          {
            id: "guest-links",
            label: "Guest & passwordless links",
            starter: "Not listed",
            academy: "Included",
            institution: "Included",
          },
          {
            id: "retention-policies",
            label: "Custom retention policies",
            starter: "Not listed",
            academy: "Not listed",
            institution: "Included",
          },
          {
            id: "advanced-analytics",
            label: "Advanced analytics",
            starter: "Not listed",
            academy: "Not listed",
            institution: "Included",
          },
          {
            id: "dedicated-support",
            label: "Dedicated support",
            starter: "Not listed",
            academy: "Not listed",
            institution: "Included",
          },
        ],
      },
    ] satisfies ComparisonGroupItem[],
    footnote:
      "Institution includes everything in Academy. “Not listed” means the current plan description does not specify that feature.",
  },
  ar: {
    heading: "قارن الخطط بالتفصيل",
    subheading:
      "قارن الحدود والمميزات المشمولة. الأسعار المعروضة للفوترة الشهرية.",
    firstColumnTitle: "مميزات الخطة",
    firstColumnSubtitle: "فوترة شهرية",
    columns: [
      {
        id: "starter",
        name: "البداية",
        priceLabel: "$0 / مقعد / شهر",
        highlighted: false,
      },
      {
        id: "academy",
        name: "الأكاديمية",
        badge: "اختيار أغلب الفرق",
        priceLabel: "$8 / مقعد / شهر",
        highlighted: true,
      },
      {
        id: "institution",
        name: "المؤسسة",
        priceLabel: "$14 / مقعد / شهر",
        highlighted: false,
      },
    ],
    groups: [
      {
        id: "workspace-members",
        title: "مساحة العمل والأعضاء",
        rows: [
          {
            id: "members",
            label: "الأعضاء",
            starter: "حتى 15",
            academy: "غير محدود",
            institution: "غير محدود",
          },
          {
            id: "workspaces",
            label: "مساحات العمل",
            starter: "1",
            academy: "5",
            institution: "5",
          },
          {
            id: "rooms",
            label: "الغرف",
            starter: "4",
            academy: "غير محدودة",
            institution: "غير محدودة",
          },
          {
            id: "virtual-office",
            label: "المكتب الافتراضي",
            starter: "مشمول",
            academy: "مشمول",
            institution: "مشمول",
          },
          {
            id: "attendance-tracking",
            label: "تتبع الحضور",
            starter: "مشمول",
            academy: "مشمول",
            institution: "مشمول",
          },
          {
            id: "audit-log",
            label: "سجل المراجعة",
            starter: "مشمول",
            academy: "مشمول",
            institution: "مشمول",
          },
        ],
      },
      {
        id: "reporting-recordings",
        title: "التقارير والتسجيلات",
        rows: [
          {
            id: "attendance-reports",
            label: "تقارير الحضور",
            starter: "يومية",
            academy: "أسبوعية وشهرية",
            institution: "أسبوعية وشهرية",
          },
          {
            id: "csv-export",
            label: "تصدير CSV",
            starter: "مشمول",
            academy: "غير مذكور",
            institution: "غير مذكور",
          },
          {
            id: "google-drive-recordings",
            label: "تسجيلات Google Drive",
            starter: "غير مذكور",
            academy: "مشمول",
            institution: "مشمول",
          },
        ],
      },
      {
        id: "access-governance-support",
        title: "الوصول والحوكمة والدعم",
        rows: [
          {
            id: "guest-links",
            label: "روابط الضيوف وبدون كلمة مرور",
            starter: "غير مذكور",
            academy: "مشمول",
            institution: "مشمول",
          },
          {
            id: "retention-policies",
            label: "سياسات احتفاظ مخصصة",
            starter: "غير مذكور",
            academy: "غير مذكور",
            institution: "مشمول",
          },
          {
            id: "advanced-analytics",
            label: "تحليلات متقدمة",
            starter: "غير مذكور",
            academy: "غير مذكور",
            institution: "مشمول",
          },
          {
            id: "dedicated-support",
            label: "دعم مخصص",
            starter: "غير مذكور",
            academy: "غير مذكور",
            institution: "مشمول",
          },
        ],
      },
    ] satisfies ComparisonGroupItem[],
    footnote:
      "المؤسسة تشمل كل مميزات الأكاديمية. “غير مذكور” يعني إن وصف الخطة الحالي مش بيحدد الميزة دي.",
  },
};
