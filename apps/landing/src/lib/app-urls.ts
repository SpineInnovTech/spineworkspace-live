/** App entry URLs — used for Sign in / Sign up redirects. Fallback domain: integratewise.co (or integratewise.online). */
const base = import.meta.env.VITE_APP_ENTRY_URL || 'https://app.integratewise.co/app';

export const APP_ENTRY_URL = base;
export const APP_LOGIN_URL = base;
export const APP_SIGNUP_URL = `${base}?signup=1`;
export const APP_ORIGIN = new URL(base).origin;

/** Use case IDs from landing page → Domain IDs in app */
export const USE_CASE_TO_DOMAIN: Record<string, string> = {
  'revenue-ops': 'REVOPS',
  'customer-success': 'CUSTOMER_SUCCESS',
  'sales': 'SALES',
  'marketing': 'MARKETING',
  'product': 'PRODUCT_ENGINEERING',
  'bizops': 'BIZOPS',
  'finance': 'FINANCE',
};

/** Signup URL with optional domain pre-selection (from landing use case) */
export function getSignupUrl(useCaseId?: string): string {
  if (!useCaseId) return APP_SIGNUP_URL;
  const domain = USE_CASE_TO_DOMAIN[useCaseId];
  if (!domain) return APP_SIGNUP_URL;
  return `${APP_SIGNUP_URL}&domain=${encodeURIComponent(domain)}`;
}
