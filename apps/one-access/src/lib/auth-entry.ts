import { normalizeReturnTo } from "@spineworkspace/contracts";

type IdentityEnvironment = Record<string, string | undefined>;

const DEFAULT_RETURN = "/auth/platform?target=integrations";

/** This legacy entry surface delegates identity to the configured workspace app. */
export function identityEntryUrl(
  mode: "login" | "signup",
  returnTo?: string | null,
  env: IdentityEnvironment = process.env,
): string | null {
  const configured = env.WEB_APP_URL ?? env.NEXT_PUBLIC_WEB_APP_URL;
  if (!configured?.trim()) return null;

  try {
    const origin = new URL(configured);
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
    if (
      origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash ||
      (origin.protocol !== "https:" &&
        !(origin.protocol === "http:" && loopback && env.NODE_ENV !== "production"))
    ) return null;

    const normalized = normalizeReturnTo(returnTo, []);
    const unsafeCharacter = normalized && [...normalized].some((character) =>
      character === "\\" || character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127
    );
    const safeReturn = normalized && !unsafeCharacter &&
      new URL(normalized, origin).origin === origin.origin
      ? normalized
      : DEFAULT_RETURN;
    const target = new URL(`/${mode}`, origin);
    target.searchParams.set("next", safeReturn);
    return target.href;
  } catch {
    return null;
  }
}

export type IdentitySearchParams = Record<string, string | string[] | undefined>;

export function identityReturnTarget(params: IdentitySearchParams): string | undefined {
  for (const name of ["next", "return", "returnTo"]) {
    const value = params[name];
    if (typeof value === "string") return value;
  }
  return undefined;
}
