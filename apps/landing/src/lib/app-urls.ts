/** App entry URLs — used for Sign in / Sign up redirects. Landing is main marketing; app lives at app.integratewise.ai */
const appOrigin = import.meta.env.VITE_APP_ORIGIN || 'https://app.integratewise.ai';
const base = import.meta.env.VITE_APP_ENTRY_URL || `${appOrigin}/app`;

export const APP_ENTRY_URL = base;
export const APP_LOGIN_URL = `${appOrigin}/login`;
export const APP_SIGNUP_URL = `${appOrigin}/signup`;
export const APP_ORIGIN = appOrigin;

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
  return `${APP_SIGNUP_URL}?domain=${encodeURIComponent(domain)}`;
}
