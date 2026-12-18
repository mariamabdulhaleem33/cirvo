import type { BillingCycle, ComparisonGroupItem } from "@/types/landing";

export const PRICING_OVERVIEW_DATA = {
  heading: "Priced per seat, billed simply",
  subheading:
    "Every plan includes the virtual office, attendance and audit log.",
  billingOptions: [
    { id: "month" as BillingCycle, label: "Monthly" },
    { id: "year" as BillingCycle, label: "Yearly · 2 months free" },
  ],
};

export const COMPARE_PLANS_DATA = {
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
};