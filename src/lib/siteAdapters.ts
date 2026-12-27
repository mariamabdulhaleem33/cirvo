import { isPlainObject } from "@/lib/deepMerge";
import type { SitePage } from "@/types/site";
import type { Content } from "./siteAdapters/shared";
import { adaptHome } from "./siteAdapters/home";
import { adaptFeatures } from "./siteAdapters/features";
import { adaptAbout } from "./siteAdapters/about";
import { adaptPricing } from "./siteAdapters/pricing";
import { adaptSecurity } from "./siteAdapters/security";
import { adaptHelp } from "./siteAdapters/help";
import { adaptContact } from "./siteAdapters/contact";

const ADAPTERS: Record<SitePage, (content: Content) => Content> = {
  home: adaptHome,
  features: adaptFeatures,
  about: adaptAbout,
  pricing: adaptPricing,
  security: adaptSecurity,
  help: adaptHelp,
  contact: adaptContact,
  careers: () => ({}),
  terms: () => ({}),
};

export function adaptSiteContent(
  page: SitePage,
  content: unknown
): Record<string, Content> {
  if (!isPlainObject(content)) return {};
  return ADAPTERS[page](content as Content) as Record<string, Content>;
}
