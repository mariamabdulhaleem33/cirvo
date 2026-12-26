/**
 * Public website (landing) API contract.
 *
 * Three public endpoints back the landing pages:
 *   GET  /api/v1/site/{page}?locale=en|ar   → page copy, editable per language
 *   GET  /api/v1/plans?locale=en|ar         → commercial plan data for pricing
 *   POST /api/v1/contact                    → website contact form
 */

/** Every page the backend can serve copy for. */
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

/** `GET /site/{page}` → `{ data: ApiSitePage }`. */
export interface ApiSitePage {
  page: string;
  locale: string;
  /** Free-form copy keyed by section (see docs/landing-api.md). */
  content: Record<string, unknown>;
  updated_at?: string;
}

/** Request body for `POST /contact`. */
export interface ContactPayload {
  name: string;
  organization: string;
  email: string;
  phone?: string | null;
  team_size?: string | null;
  message: string;
  locale?: SiteLocale;
}

/** `POST /contact` → 201 `{ data: { received: true } }`. */
export interface ContactResponse {
  received?: boolean;
}
