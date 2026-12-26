import type { ApiSitePage, ContactPayload, ContactResponse, SiteLocale, SitePage } from "@/types/site";
import { apiClient } from "@/services/apiClient";
import { req, reqCsrf } from "@/services/http";
import type { ApiData } from "@/types/api";

/**
 * Public website endpoints — no authentication required.
 * Page copy is editable per language from the platform admin.
 */
export const siteService = {
  /** `GET /api/v1/site/{page}?locale=en|ar` → `{ data: { page, locale, content, updated_at } }`. */
  async page(page: SitePage, locale: SiteLocale = "en"): Promise<ApiSitePage> {
    const body = await req(() =>
      apiClient.get<ApiData<ApiSitePage>>(`/api/v1/site/${page}`, {
        params: { locale },
        timeout: 8000,
      }),
    );
    return body.data;
  },

  /** `POST /api/v1/contact` → 201 `{ data: { received: true } }`. */
  async contact(payload: ContactPayload): Promise<ContactResponse> {
    const body = await reqCsrf(() =>
      apiClient.post<ApiData<ContactResponse>>(`/api/v1/contact`, payload, {
        timeout: 15000,
      }),
    );
    return body.data;
  },
};
