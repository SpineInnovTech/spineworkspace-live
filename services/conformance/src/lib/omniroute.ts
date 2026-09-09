/**
 * Thin read-only client for the OmniRoute control surface.
 * Live invariants are skipped unless CONFORMANCE_LIVE=1 and the gateway answers.
 */
const BASE = process.env.OMNIROUTE_BASE_URL ?? "http://127.0.0.1:20128";

export const LIVE = process.env.CONFORMANCE_LIVE === "1";

export interface ComboModel {
  id: string;
  kind: string;
  model: string;
  providerId: string;
  weight: number;
}

export interface Combo {
  id: string;
  name: string;
  strategy: string;
  models: ComboModel[];
  computed_context_length?: number;
}

export interface Connection {
  provider: string;
  isActive: boolean;
  testStatus: string;
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`GET ${path} -> ${res.status}`);
  return (await res.json()) as T;
}

export async function reachable(): Promise<boolean> {
  try {
    await get("/api/health/ping");
    return true;
  } catch {
    return false;
  }
}

export const getCombos = () => get<{ combos: Combo[] }>("/api/combos").then((r) => r.combos);
export const getConnections = () =>
  get<{ connections: Connection[] }>("/api/providers").then((r) => r.connections);
export const getSettings = () => get<Record<string, unknown>>("/api/settings");

/**
 * INV-07: Enable credential redaction in OmniRoute.
 * Once enabled, full request payloads are redacted before persistence.
 */
export async function enableCredentialRedaction(): Promise<boolean> {
  const res = await fetch(`${BASE}/api/settings`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credentialRedactionEnabled: true }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`PATCH /api/settings -> ${res.status}`);
  const settings = (await res.json()) as Record<string, unknown>;
  return settings.credentialRedactionEnabled === true;
}

/** Provider prefix of a combo member, e.g. "agy/gemini-3-flash" -> "agy". */
export const providerOf = (m: ComboModel): string => String(m.providerId).split("/")[0];

/**
 * Model families a route name may assert. A route named for a family must only
 * contain members of that family.
 */
export const FAMILY_PATTERNS: Record<string, RegExp> = {
  "claude-opus": /claude[-.]?opus/i,
  "claude-sonnet": /claude[-.]?sonnet/i,
  "claude-haiku": /claude[-.]?haiku/i,
  codestral: /codestral/i,
};

/** Returns the family a route name asserts, or null if the name is generic. */
export function assertedFamily(routeName: string): string | null {
  for (const [family, pattern] of Object.entries(FAMILY_PATTERNS)) {
    if (pattern.test(routeName)) return family;
  }
  return null;
}
