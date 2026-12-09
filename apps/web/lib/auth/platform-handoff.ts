const TARGETS = {
  integrations: "/integrate",
  marketplace: "/integrate/marketplace",
  /** Shared My Connections surface — Platform Integration Manager connections view. */
  connections: "/integrate?view=connections",
} as const;

export type PlatformTarget = keyof typeof TARGETS;

const RESUME_ROOTS = new Set(["overview", "integrate", "configure", "context", "capabilities", "govern", "executions", "audit", "intelligence", "knowledge", "developers", "account", "admin", "pipelines", "runtime", "control", "my-work", "workspace", "readiness"]);

/** Bounded Console page paths only. Identity credentials never belong in a return URL. */
export function platformResumePath(value: string | null): string | null {
  if (!value || value.length > 2048 || (value.includes("\\") || [...value].some(char => char.charCodeAt(0) <= 32 || char.charCodeAt(0) === 127)) || !value.startsWith("/") || value.startsWith("//")) return null;
  try {
    const url = new URL(value, "https://console.invalid");
    if (url.origin !== "https://console.invalid" || !/^\/[A-Za-z0-9_/-]*$/.test(url.pathname)
      || !RESUME_ROOTS.has(url.pathname.split("/")[1]) || url.pathname !== value.split(/[?#]/)[0]
      || /(?:^|[&#])(?:token|access_token|session_token|credential|code)=/i.test(url.hash)
      || [...url.searchParams.keys()].some(key => /^(token|access_token|session_token|credential|code)$/i.test(key))) return null;
    return value;
  } catch { return null; }
}

/** Fixed entry points, or a bounded page on the configured Console origin. */
export function platformHandoffPath(value: string | null | undefined): string | null {
  if (Object.keys(TARGETS).some((target) => value === `/auth/platform?target=${target}`)) return value!;
  if (!value?.startsWith("/auth/platform?")) return null;
  try {
    const url = new URL(value, "https://entry.invalid");
    const path = platformResumePath(url.searchParams.get("path"));
    const canonical = `/auth/platform?${new URLSearchParams({ target: "resume", path: path ?? "" })}`;
    return path && value === canonical ? value : null;
  } catch {
    return null;
  }
}

/**
 * The Console sign-in URL that restores a bounded return preserved through
 * sign-up (`console_next`). The return must be a bounded Console page path
 * and the configured Console origin must be clean — a query, credential or
 * non-loopback http origin refuses the handoff instead of widening it.
 */
export function consoleLoginDestination(
  consoleNext: string | null | undefined,
  configured: string | undefined,
  production: boolean
): string | null {
  const path = platformResumePath(consoleNext ?? null);
  if (!path || !configured) return null;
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
    ) {
      return null;
    }
    return new URL(`/login?${new URLSearchParams({ next: path })}`, origin).href;
  } catch {
    return null;
  }
}

export function platformConsoleDestination(
  handoff: string,
  configured: string | undefined,
  production: boolean
): string | null {
  if (!platformHandoffPath(handoff) || !configured) return null;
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
    const parameters = new URL(handoff, "https://entry.invalid").searchParams;
    const target = parameters.get("target") as PlatformTarget | "resume";
    const path = target === "resume" ? platformResumePath(parameters.get("path")) : TARGETS[target];
    return path ? new URL(path, origin).href : null;
  } catch {
    return null;
  }
}
