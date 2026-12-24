export interface UsageMetric {
  id: string;
  label: string;
  valueLabel: string;
  percentage: number;
}

export type InvoiceStatus = "trial" | "paid" | "open";

export interface InvoiceRecord {
  id: string;
  month: string;
  planTransition: string;
  amount: string;
  status: InvoiceStatus;
  pdfUrl?: string;
}