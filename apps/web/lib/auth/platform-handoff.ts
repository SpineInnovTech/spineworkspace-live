const TARGETS = {
  integrations: "/integrate",
  marketplace: "/integrate/marketplace",
} as const;

export type PlatformTarget = keyof typeof TARGETS;

/** Fixed same-origin entry points only; arbitrary return URLs are never accepted. */
export function platformHandoffPath(value: string | null | undefined): string | null {
  return Object.keys(TARGETS).some((target) => value === `/auth/platform?target=${target}`)
    ? value!
    : null;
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
    const target = new URL(handoff, "https://entry.invalid").searchParams.get(
      "target"
    ) as PlatformTarget;
    return new URL(TARGETS[target], origin).href;
  } catch {
    return null;
  }
}
