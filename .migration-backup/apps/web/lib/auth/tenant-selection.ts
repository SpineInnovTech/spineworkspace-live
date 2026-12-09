import { assertOnboardingConfigured } from "@/lib/onboarding/server-state";
import { readCookieValue } from "@/lib/session";

export const TENANT_SELECTION_COOKIE = "iw_tenant_selection";
const PURPOSE = "workspace-tenant-selection-v1";

/** A non-secret binding to the exact verified platform credential, not a token. */
export async function sessionCredentialBinding(bearer: string): Promise<string> {
  const token = bearer.replace(/^Bearer\s+/i, "").trim();
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function base64Url(bytes: Uint8Array): string {
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64 + "=".repeat((4 - base64.length % 4) % 4)), (char) => char.charCodeAt(0));
}

async function selectionKey(): Promise<CryptoKey> {
  assertOnboardingConfigured();
  const key = process.env.IW_ONBOARDING_SECRET || process.env.SESSION_SECRET || "dev-onboarding-secret-do-not-use-in-prod";
  return crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

type TenantSelection = { principalId: string; tenantId: string; credentialBinding: string };

/** Purpose-separated signature using the existing session signing secret. */
export async function encodeTenantSelection(input: { principalId: string; tenantId: string; bearer: string }): Promise<string> {
  const selection: TenantSelection = { principalId: input.principalId, tenantId: input.tenantId, credentialBinding: await sessionCredentialBinding(input.bearer) };
  const payload = base64Url(new TextEncoder().encode(JSON.stringify(selection)));
  const signature = await crypto.subtle.sign("HMAC", await selectionKey(), new TextEncoder().encode(`${PURPOSE}:${payload}`));
  return `${payload}.${base64Url(new Uint8Array(signature))}`;
}

async function decodeSelection(value: string | null): Promise<TenantSelection | null> {
  if (!value) return null;
  try {
    const [payload, signature, extra] = value.split(".");
    if (!payload || !signature || extra) return null;
    if (!await crypto.subtle.verify("HMAC", await selectionKey(), fromBase64Url(signature) as BufferSource, new TextEncoder().encode(`${PURPOSE}:${payload}`))) return null;
    const parsed: unknown = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    if (!parsed || typeof parsed !== "object") return null;
    const state = parsed as Partial<TenantSelection>;
    return typeof state.principalId === "string" && state.principalId.length > 0
      && typeof state.tenantId === "string" && state.tenantId.length > 0
      && typeof state.credentialBinding === "string" && /^[a-f0-9]{64}$/.test(state.credentialBinding)
      ? state as TenantSelection : null;
  } catch { return null; }
}

/**
 * Return only a preference bound to this credential. Gateway must independently
 * verify the credential and active membership; this cookie grants no authority.
 * Never accept a browser x-tenant-id as a substitute for the signed preference.
 */
export async function selectedTenantHint(incoming: Pick<Headers, "get">, bearer: string): Promise<string | null> {
  let value: string | null;
  try { value = readCookieValue(incoming.get("cookie"), TENANT_SELECTION_COOKIE); } catch { return null; }
  const state = await decodeSelection(value);
  if (!state || state.credentialBinding !== await sessionCredentialBinding(bearer)) return null;
  return state.tenantId;
}

/** Renewal only: caller has already verified the new identity credential. */
export async function selectedTenantForVerifiedPrincipal(incoming: Pick<Headers, "get">, verifiedPrincipalId: string): Promise<string | null> {
  const state = await signedTenantSelection(incoming);
  return state?.principalId === verifiedPrincipalId ? state.tenantId : null;
}

/** Signed continuity preference only; neither the signature nor these fields grant membership. */
export async function signedTenantSelection(incoming: Pick<Headers, "get">): Promise<Pick<TenantSelection, "principalId" | "tenantId"> | null> {
  try {
    const state = await decodeSelection(readCookieValue(incoming.get("cookie"), TENANT_SELECTION_COOKIE));
    return state ? { principalId: state.principalId, tenantId: state.tenantId } : null;
  } catch { return null; }
}

/** Current request preference for server helpers whose caller only has a bearer. */
export async function currentTenantHint(bearer: string): Promise<string | null> {
  try {
    const { headers } = await import("next/headers");
    return await selectedTenantHint(await headers(), bearer);
  } catch { return null; }
}
