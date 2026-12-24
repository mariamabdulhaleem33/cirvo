import type { InvoiceRecord, UsageMetric } from "@/types/dashboard/admin/billing";

export const USAGE_METRICS: UsageMetric[] = [
  {
    id: "seats",
    label: "Seats",
    valueLabel: "46 / 60",
    percentage: 77,
  },
  {
    id: "spaces",
    label: "Spaces",
    valueLabel: "2 / 5",
    percentage: 40,
  },
  {
    id: "storage",
    label: "Recording storage",
    valueLabel: "38 GB / 100 GB",
    percentage: 38,
  },
  {
    id: "guest-minutes",
    label: "Guest minutes",
    valueLabel: "1240 / 5000",
    percentage: 25,
  },
];

export const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: "inv-nov-2026",
    month: "Nov 2026",
    planTransition: "Starter → Academy",
    amount: "$0.00",
    status: "trial",
  },
  {
    id: "inv-oct-2026",
    month: "Oct 2026",
    planTransition: "Starter → Academy",
    amount: "$120.00",
    status: "paid",
  },
  {
    id: "inv-sep-2026",
    month: "Sep 2026",
    planTransition: "Starter → Academy",
    amount: "$120.00",
    status: "paid",
  },
  {
    id: "inv-aug-2026",
    month: "Aug 2026",
    planTransition: "Starter → Academy",
    amount: "$96.00",
    status: "paid",
  },
];