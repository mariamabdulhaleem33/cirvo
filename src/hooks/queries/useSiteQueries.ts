import { useMemo } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useSettings } from "@/context/useSettings";
import { deepMerge } from "@/lib/deepMerge";
import { adaptSiteContent } from "@/lib/siteAdapters";
import { siteService } from "@/services/site.service";
import { plansService } from "@/services/billing.service";
import type { ContactPayload, SitePage } from "@/types/site";
const SITE_QUERY_KEYS = {
  all: ["site"] as const,
  page: (page: SitePage, locale: string) => ["site", "page", page, locale] as const,
  contact: ["site", "contact"] as const,
  plans: (locale: string) => ["plans", locale] as const,
};

export function usePlansQuery(locale: "en" | "ar" = "en") {
  return useQuery({
    queryKey: SITE_QUERY_KEYS.plans(locale),
    queryFn: () => plansService.list(locale),
    staleTime: 10 * 60 * 1000,
  });
}

export function useSitePageQuery(page: SitePage) {
  const { language } = useSettings();

  return useQuery({
    queryKey: SITE_QUERY_KEYS.page(page, language),
    queryFn: () => siteService.page(page, language),
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
}

export function useSiteSection<T>(
  page: SitePage,
  section: string,
  bundle: { en: T; ar: T },
): T {
  const { language } = useSettings();
  const { data } = useSitePageQuery(page);

  const fallback = bundle[language];
  const content = data?.content;

  const adapted = useMemo(
    () => adaptSiteContent(page, content),
    [page, content]
  );
  const override = adapted[section];

  return useMemo(
    () => deepMerge(fallback, override),
    [fallback, override]
  );
}

export function useContactMutation() {
  const { language } = useSettings();

  return useMutation({
    mutationKey: SITE_QUERY_KEYS.contact,
    mutationFn: (payload: Omit<ContactPayload, "locale">) =>
      siteService.contact({ ...payload, locale: language }),
  });
}
