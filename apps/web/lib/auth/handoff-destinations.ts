const WORKBENCH_PATH = /^\/workspace(\/[A-Za-z0-9_-]+)*$/;
const WORKBENCH_PARAM_KEY = /^[a-z][a-z0-9_]{0,31}$/;
const WORKBENCH_PARAM_VALUE = /^[A-Za-z0-9_.:-]{0,200}$/;
const RESERVED_PARAM_KEY = /^(token|access_token|session_token|credential|code)$/i;

export const HOST_TXN = /^txn_[0-9a-f]{32}$/;

/** A bare origin from server config. Never throws; returns null when invalid. */
export function configuredOrigin(configured: string | undefined, production: boolean): URL | null {
  if (!configured) return null;
  try {
    const origin = new URL(configured);
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
    if (
      origin.username ||
      origin.password ||
      origin.search ||
      origin.hash ||
      origin.pathname !== "/" ||
      (origin.protocol !== "https:" && !(origin.protocol === "http:" && loopback && !production))
    )
      return null;
    return origin;
  } catch {
    return null;
  }
}

/** A bounded Human Workbench page path and query. Identity credentials never belong in a return URL. */
export function workbenchResumePath(value: string | null): string | null {
  if (!value || value.length > 2048) return null;
  if (
    value.includes("\\") ||
    [...value].some((char) => char.charCodeAt(0) <= 32 || char.charCodeAt(0) === 127) ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("#")
  )
    return null;
  try {
    const url = new URL(value, "https://workbench.invalid");
    if (url.origin !== "https://workbench.invalid") return null;
    if (url.pathname !== value.split("?")[0]) return null;
    if (!WORKBENCH_PATH.test(url.pathname)) return null;
    for (const [key, parameter] of url.searchParams)
      if (
        !WORKBENCH_PARAM_KEY.test(key) ||
        RESERVED_PARAM_KEY.test(key) ||
        !WORKBENCH_PARAM_VALUE.test(parameter)
      )
        return null;
    return value;
  } catch {
    return null;
  }
}

/** Canonical workbench hand-off: "/auth/workbench?path=<resume>". */
export function workbenchHandoffPath(value: string | null | undefined): string | null {
  if (!value?.startsWith("/auth/workbench?")) return null;
  try {
    const url = new URL(value, "https://entry.invalid");
    const path = workbenchResumePath(url.searchParams.get("path"));
    const canonical = `/auth/workbench?${new URLSearchParams({ path: path ?? "" })}`;
    return path && value === canonical ? value : null;
  } catch {
    return null;
  }
}

export function workbenchDestination(
  handoff: string,
  configured: string | undefined,
  production: boolean
): string | null {
  const handoffPath = workbenchHandoffPath(handoff);
  const origin = configuredOrigin(configured, production);
  if (!handoffPath || !origin) return null;
  const path = workbenchResumePath(
    new URL(handoffPath, "https://entry.invalid").searchParams.get("path")
  );
  return path ? new URL(path, origin).href : null;
}

/** Canonical host hand-off: "/auth/host?txn=<id>". */
export function hostHandoffPath(value: string | null | undefined): string | null {
  const prefix = "/auth/host?txn=";
  if (!value?.startsWith(prefix)) return null;
  return HOST_TXN.test(value.slice(prefix.length)) ? value : null;
}

export function hostAuthorizeDestination(
  handoff: string,
  configuredIssuer: string | undefined,
  production: boolean
): string | null {
  const handoffPath = hostHandoffPath(handoff);
  const origin = configuredOrigin(configuredIssuer, production);
  if (!handoffPath || !origin) return null;
  const id = handoffPath.slice("/auth/host?txn=".length);
  return new URL("/oauth/authorize?txn=" + id, origin).href;
}

/** Hand-offs that must complete workspace onboarding first. */
export function onboardingHandoffPath(value: string | null | undefined): string | null {
  return workbenchHandoffPath(value) ?? hostHandoffPath(value);
}
