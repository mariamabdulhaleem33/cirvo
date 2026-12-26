import { req, reqCsrf, apiClient } from "@/services/http";
import type { ApiData, ApiInvoice, ApiMessage, ApiPlan, ApiPlansMeta } from "@/types/api";

/** Plans, billing, invoices, Google Drive/Calendar integrations, public site. */

export interface BillingUsageEntry {
  used?: number;
  limit?: number | null;
}

export interface BillingSubscription {
  plan?: string;
  plan_name?: string;
  status?: string;
  interval?: string;
  seats?: number;
  trial_ends_at?: string | null;
  current_period_start?: string | null;
  current_period_end?: string | null;
  grace_ends_at?: string | null;
  cancel_at_period_end?: boolean;
  /** Price per seat in the smallest currency unit (cents). */
  price_per_seat?: number;
  card?: { brand?: string; last4?: string } | null;
}

export interface BillingPlanOption {
  key: string;
  name: string;
  price_per_seat?: { month?: number; year?: number };
  limits?: {
    seats?: number | null;
    workspaces?: number | null;
    rooms?: number | null;
    storage_gb?: number | null;
    guest_minutes?: number | null;
  };
  features?: string[];
}

export interface BillingState {
  subscription?: BillingSubscription | null;
  usage?: {
    seats?: BillingUsageEntry;
    workspaces?: BillingUsageEntry;
    rooms?: BillingUsageEntry;
    storage_bytes?: BillingUsageEntry;
    guest_minutes?: BillingUsageEntry;
  };
  plans?: BillingPlanOption[];
  currency?: string;
  yearly_months?: number;
  payments_enabled?: boolean;
}

export interface CheckoutPayload {
  plan: string;
  interval: "month" | "year";
  seats: number;
  return_path?: string;
}

export const plansService = {
  list(locale: "en" | "ar" = "en") {
    return req(() =>
      apiClient.get<ApiData<ApiPlan[]> & { meta?: ApiPlansMeta }>(`/api/v1/plans`, { params: { locale } }),
    );
  },
};

export const billingService = {
  get(orgId: string) {
    return req(() => apiClient.get<ApiData<BillingState>>(`/api/v1/orgs/${orgId}/billing`));
  },
  checkout(orgId: string, payload: CheckoutPayload) {
    return reqCsrf(() =>
      apiClient.post<ApiData<{ checkout_url?: string }>>(`/api/v1/orgs/${orgId}/billing/checkout`, payload),
    );
  },
  cancel(orgId: string) {
    return reqCsrf(() => apiClient.post<ApiMessage>(`/api/v1/orgs/${orgId}/billing/cancel`));
  },
  resume(orgId: string) {
    return reqCsrf(() => apiClient.post<ApiMessage>(`/api/v1/orgs/${orgId}/billing/resume`));
  },
  invoices(orgId: string) {
    return req(() => apiClient.get<ApiData<ApiInvoice[]>>(`/api/v1/orgs/${orgId}/billing/invoices`));
  },
  invoice(orgId: string, invoiceId: string) {
    return req(() =>
      apiClient.get<ApiData<ApiInvoice>>(`/api/v1/orgs/${orgId}/billing/invoices/${invoiceId}`),
    );
  },
  invoicePdfUrl(orgId: string, invoiceId: string) {
    return `${apiClient.defaults.baseURL}/api/v1/orgs/${orgId}/billing/invoices/${invoiceId}/pdf`;
  },
  payInvoice(orgId: string, invoiceId: string, returnPath: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<{ checkout_url?: string }>>(
        `/api/v1/orgs/${orgId}/billing/invoices/${invoiceId}/pay`,
        { return_path: returnPath },
      ),
    );
  },
  /** Dev-only fake checkout flow. */
  fakeCheckout(invoiceId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiMessage>(`/api/v1/billing/fake-checkout/${invoiceId}`),
    );
  },
};

export const integrationsService = {
  getDrive(orgId: string) {
    return req(() => apiClient.get<ApiData<unknown>>(`/api/v1/orgs/${orgId}/drive`));
  },
  connectDrive(orgId: string, payload: { folder_name?: string; return_path: string }) {
    return reqCsrf(() =>
      apiClient.post<ApiData<{ redirect_url?: string }>>(`/api/v1/orgs/${orgId}/drive/connect`, payload),
    );
  },
  disconnectDrive(orgId: string) {
    return reqCsrf(() => apiClient.delete<ApiMessage>(`/api/v1/orgs/${orgId}/drive`));
  },
  getCalendar(orgId: string) {
    return req(() => apiClient.get<ApiData<unknown>>(`/api/v1/orgs/${orgId}/calendar`));
  },
  connectCalendar(orgId: string, returnPath: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<{ redirect_url?: string }>>(`/api/v1/orgs/${orgId}/calendar/connect`, {
        return_path: returnPath,
      }),
    );
  },
  disconnectCalendar(orgId: string) {
    return reqCsrf(() => apiClient.delete<ApiMessage>(`/api/v1/orgs/${orgId}/calendar`));
  },
};

/** Public website content + contact form (no auth). */
export const siteService = {
  page(page: string, locale: "en" | "ar" = "en") {
    return req(() => apiClient.get<ApiData<unknown>>(`/api/v1/site/${page}`, { params: { locale } }));
  },
  contact(payload: { name: string; organization?: string; email: string; message: string }) {
    return reqCsrf(() => apiClient.post<ApiMessage>(`/api/v1/contact`, payload));
  },
};
