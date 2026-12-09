import "server-only";

/** Web's signed organization preference. It is a hint, never authority. */
export const TENANT_SELECTION_COOKIE = "iw_tenant_selection";
const PURPOSE = "workspace-tenant-selection-v1";

export interface TenantSelectionHint {
  principalId: string;
  tenantId: string;
}

function decodeBase64Url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64 + "=".repeat((4 - base64.length % 4) % 4)), (character) => character.charCodeAt(0));
}

function hex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Verify Web's cookie signature and its binding to the exact session token. */
export async function tenantSelectionHint(value: string | undefined, credential: string): Promise<TenantSelectionHint | null> {
  const secret = process.env.IW_ONBOARDING_SECRET || process.env.SESSION_SECRET;
  if (!secret || !value || value.length > 2048) return null;
  try {
    const [payload, signature, extra] = value.split(".");
    if (!payload || !signature || extra) return null;
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const valid = await crypto.subtle.verify("HMAC", key, decodeBase64Url(signature) as BufferSource, new TextEncoder().encode(`${PURPOSE}:${payload}`));
    if (!valid) return null;
    const decoded: unknown = JSON.parse(new TextDecoder().decode(decodeBase64Url(payload)));
    if (!decoded || typeof decoded !== "object") return null;
    const state = decoded as { principalId?: unknown; tenantId?: unknown; credentialBinding?: unknown };
    if (typeof state.principalId !== "string" || !state.principalId || state.principalId.length > 200 ||
        typeof state.tenantId !== "string" || !state.tenantId || state.tenantId.length > 200 ||
        typeof state.credentialBinding !== "string" || !/^[a-f0-9]{64}$/.test(state.credentialBinding)) return null;
    const token = credential.replace(/^Bearer\s+/i, "").trim();
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
    if (hex(new Uint8Array(digest)) !== state.credentialBinding) return null;
    return { principalId: state.principalId, tenantId: state.tenantId };
  } catch {
    return null;
  }
}
