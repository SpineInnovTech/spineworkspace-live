import {
  AUTH_ORIGIN,
  SPINE_INNOVLABS_SITE,
  SPINE_WORKSPACE_APEX,
  SPINE_WORKSPACE_APP,
} from "./runtime-url-bindings";
import { isVercelPreview } from "./vercel-preview";

export const WORKSPACE_ENTRY_PATH = "/workspace/my-work";

function publicOrigin(value: string, name: string): string {
  let url: URL;
  try { url = new URL(value); } catch { throw new Error(`Invalid public origin: ${name}`); }
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if ((url.protocol !== "https:" && !(loopback && url.protocol === "http:"))
    || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error(`Expected a public HTTPS origin: ${name}`);
  }
  return url.origin;
}

const appOrigin = publicOrigin(SPINE_WORKSPACE_APP, "workspace");
const authOrigin = publicOrigin(AUTH_ORIGIN, "auth");

/** Opt in only once an environment serves the first-party Console at this origin. */
export function platformReadinessSignInUrl(origin = process.env.NEXT_PUBLIC_PLATFORM_ORIGIN): string | null {
  if (!origin) return null;
  try {
    const login = new URL("/login", publicOrigin(origin, "platform"));
    login.searchParams.set("next", "/readiness");
    return login.href;
  } catch {
    return null;
  }
}

/** Auth remains on the app; this helper supplies only a bounded return hint. */
export function appAuthUrl(
  target: "login" | "signup",
  options?: { next?: string; entryDomain?: string | null },
): string {
  const next = options?.next ?? WORKSPACE_ENTRY_PATH;
  const destination = new URL(next, appOrigin);
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")
    || destination.origin !== appOrigin || !/^\/workspace(?:\/|$)/.test(destination.pathname)) {
    throw new Error("Auth return paths must stay within the workspace");
  }
  const params = new URLSearchParams({ next });
  if (options?.entryDomain) params.set("entry_domain", options.entryDomain);
  return `${isVercelPreview() ? "" : appOrigin}/${target}?${params.toString()}`;
}

/** Compatibility alias for product sign-in; the auth host serves API/OAuth routes. */
export function oneAccessAuthUrl(
  target: "login" | "signup",
  options?: { returnTo?: string; entryDomain?: string | null },
): string {
  return appAuthUrl(target, { next: options?.returnTo, entryDomain: options?.entryDomain });
}

export const SITE_LINKS = {
  corporate: publicOrigin(SPINE_INNOVLABS_SITE, "corporate"),
  product: publicOrigin(SPINE_WORKSPACE_APEX, "product"),
  auth: authOrigin,
  app: isVercelPreview() ? "" : appOrigin,
  workspace: `${isVercelPreview() ? "" : appOrigin}${WORKSPACE_ENTRY_PATH}`,
  signup: appAuthUrl("signup"),
  login: appAuthUrl("login"),
  authLogin: appAuthUrl("login"),
  authSignup: appAuthUrl("signup"),
  documentation: "https://docs.spineworkspace.com/",
} as const;

/** Explicit site attribution; never copy the current URL's auth or return parameters. */
export function referralUrl(href: string, source: "spineinnovtech" | "spineworkspace"): string {
  const url = new URL(href);
  publicOrigin(url.origin, "referral");
  url.searchParams.set("utm_source", source);
  url.searchParams.set("utm_medium", "referral");
  return url.toString();
}
