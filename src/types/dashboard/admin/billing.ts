export interface UsageMetric {
  id: string;
  label: string;
  valueLabel: string;
  percentage: number;
}

export type InvoiceStatus = "trial" | "open" | "paid" | "other";

export interface InvoiceRecord {
  id: string;
  month: string;
  planTransition: string;
  amount: string;
  status: InvoiceStatus;
  /** Raw status from the API, shown as-is when it isn't a known status. */
  statusRaw?: string;
  payable?: boolean;
  pdfUrl?: string;
}
