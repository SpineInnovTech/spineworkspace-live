/** Main domain for IntegrateWise */
export const MAIN_DOMAIN = "https://integratewise.ai";

/**
 * App login — temporarily keep on same origin (no redirect to app.integratewise.ai).
 * Sign in / Sign up use APP_ENTRY_URL = "/app". To re-enable app subdomain, set
 * APP_LOGIN_URL to https://app.integratewise.ai and use for nav CTAs.
 */
export const APP_ENTRY_URL = "/app";
export const APP_LOGIN_URL = "/app";
export const APP_SIGNUP_URL = "/app?signup=1";

/** Book Demo — Calendly scheduling */
export const DEMO_CALENDLY_URL = "https://calendly.com/connect-integratewise/new-meeting";

const origin =
  typeof window !== "undefined" ? window.location.origin : (import.meta.env?.VITE_APP_ORIGIN as string) || MAIN_DOMAIN;
export const APP_ORIGIN = origin;

/** Use case IDs from landing → Domain IDs in app */
export const USE_CASE_TO_DOMAIN: Record<string, string> = {
  "revenue-ops": "REVOPS",
  "customer-success": "CUSTOMER_SUCCESS",
  sales: "SALES",
  marketing: "MARKETING",
  product: "PRODUCT_ENGINEERING",
  bizops: "BIZOPS",
  finance: "FINANCE",
};

export function getSignupUrl(useCaseId?: string): string {
  if (!useCaseId) return APP_SIGNUP_URL;
  const domain = USE_CASE_TO_DOMAIN[useCaseId];
  if (!domain) return APP_SIGNUP_URL;
  return `${APP_SIGNUP_URL}&domain=${encodeURIComponent(domain)}`;
}
