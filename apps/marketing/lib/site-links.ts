import { canonicalProductPath } from "@spineworkspace/workbench-config";
import {
  AUTH_ORIGIN,
  subdomainWorkspaceUrl,
  SPINE_INNOVLABS_SITE,
  SPINE_WORKSPACE_APEX,
  SPINE_WORKSPACE_APP,
} from "./runtime-url-bindings";

export const WORKSPACE_ENTRY_PATH = "/work";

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

/** Auth remains on the app; this helper supplies only a bounded return hint. */
export function appAuthUrl(
  target: "login" | "signup",
  options?: { next?: string; entryDomain?: string | null },
): string {
  const next = canonicalProductPath(options?.next ?? WORKSPACE_ENTRY_PATH);
  if (!next) throw new Error("Auth return paths must stay within the product");
  const destination = new URL(next, appOrigin);
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")
    || destination.origin !== appOrigin) {
    throw new Error("Auth return paths must stay within the product");
  }
  const params = new URLSearchParams({ next });
  if (options?.entryDomain) params.set("entry_domain", options.entryDomain);
  return `${appOrigin}/${target}?${params.toString()}`;
}

/**
 * Direct One Access auth link on auth.spineworkspace.com
 * with post-auth return parameter pointing to the workspace app.
 */
export function oneAccessAuthUrl(
  target: "login" | "signup",
  options?: { returnTo?: string; entryDomain?: string | null },
): string {
  const next = options?.returnTo ?? WORKSPACE_ENTRY_PATH;
  const params = new URLSearchParams({ next, return: next });
  if (options?.entryDomain) params.set("entry_domain", options.entryDomain);
  return `${authOrigin}/${target}?${params.toString()}`;
}

export const SITE_LINKS = {
  corporate: publicOrigin(SPINE_INNOVLABS_SITE, "corporate"),
  product: publicOrigin(SPINE_WORKSPACE_APEX, "product"),
  auth: authOrigin,
  app: appOrigin,
  workspace: `${appOrigin}${WORKSPACE_ENTRY_PATH}`,
  signup: appAuthUrl("signup"),
  login: appAuthUrl("login"),
  authLogin: `${authOrigin}/login`,
  authSignup: `${authOrigin}/signup`,
  documentation: `${subdomainWorkspaceUrl("docs")}/`,
} as const;

/** Explicit site attribution; never copy the current URL's auth or return parameters. */
export function referralUrl(href: string, source: "spineinnovtech" | "spineworkspace"): string {
  const url = new URL(href);
  publicOrigin(url.origin, "referral");
  url.searchParams.set("utm_source", source);
  url.searchParams.set("utm_medium", "referral");
  return url.toString();
}
