import type { ApiSitePage, ContactPayload, ContactResponse, SiteLocale, SitePage } from "@/types/site";
import { apiClient } from "@/services/apiClient";
import { req, reqCsrf } from "@/services/http";
import type { ApiData } from "@/types/api";

export const siteService = {

  async page(page: SitePage, locale: SiteLocale = "en"): Promise<ApiSitePage> {
    const body = await req(() =>
      apiClient.get<ApiData<ApiSitePage>>(`/api/v1/site/${page}`, {
        params: { locale },
        timeout: 8000,
      }),
    );
    return body.data;
  },

  async contact(payload: ContactPayload): Promise<ContactResponse> {
    const body = await reqCsrf(() =>
      apiClient.post<ApiData<ContactResponse>>(`/api/v1/contact`, payload, {
        timeout: 15000,
      }),
    );
    return body.data;
  },
};
