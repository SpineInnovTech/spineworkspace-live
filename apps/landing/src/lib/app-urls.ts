/** App entry URLs — used for Sign in / Sign up redirects */
const base = import.meta.env.VITE_APP_ENTRY_URL || 'https://app.integratewise.ai/app';

export const APP_ENTRY_URL = base;
export const APP_LOGIN_URL = base;
export const APP_SIGNUP_URL = `${base}?signup=1`;
export const APP_ORIGIN = new URL(base).origin;
