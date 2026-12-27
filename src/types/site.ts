export type SitePage =
  | "home"
  | "features"
  | "about"
  | "pricing"
  | "security"
  | "help"
  | "contact"
  | "careers"
  | "terms";

export type SiteLocale = "en" | "ar";

export interface ApiSitePage {
  page: string;
  locale: string;

  content: Record<string, unknown>;
  updated_at?: string;
}

export interface ContactPayload {
  name: string;
  organization: string;
  email: string;
  phone?: string | null;
  team_size?: string | null;
  message: string;
  locale?: SiteLocale;
}

export interface ContactResponse {
  received?: boolean;
}
