import "server-only";
import { readCookieValue } from "@/lib/session";
import { platformHandoffPath, platformResumePath } from "@/lib/auth/platform-handoff";
import { safeWorkspacePath } from "@spineworkspace/workbench-config";
export const PENDING_INVITATION_COOKIE = "iw_pending_invitation";
export const INVITATION_ENTRY = "/invitations/accept";
const TTL = 15 * 60,
  purpose = "pending-invitation-v1";
export type PendingInvitation = {
  token: string;
  returnTo: string;
  challenge: string;
  expiresAt: number;
};
const b64 = (bytes: Uint8Array) =>
  btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
const bytes = (value: string) =>
  Uint8Array.from(
    atob(value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4)),
    (c) => c.charCodeAt(0)
  );
async function key() {
  const secret = (process.env.IW_ONBOARDING_SECRET || process.env.SESSION_SECRET)?.trim();
  if (!secret) throw new Error("invitation_signing_not_configured");
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}
export function invitationReturnTo(value: string | null | undefined) {
  return (
    platformHandoffPath(value) ||
    (platformResumePath(value ?? null) && safeWorkspacePath(value)) ||
    "/auth/platform?target=integrations"
  );
}
export async function createPendingInvitation(token: string, returnTo: string | null) {
  if (
    !token ||
    token.length > 512 ||
    /\s/.test(token) ||
    [...token].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)
  )
    throw new Error("invalid_invitation");
  const pending: PendingInvitation = {
    token,
    returnTo: invitationReturnTo(returnTo),
    challenge: crypto.randomUUID(),
    expiresAt: Math.floor(Date.now() / 1000) + TTL,
  };
  const payload = b64(new TextEncoder().encode(JSON.stringify(pending)));
  return `${payload}.${b64(new Uint8Array(await crypto.subtle.sign("HMAC", await key(), new TextEncoder().encode(`${purpose}:${payload}`))))}`;
}
export async function pendingInvitation(headers: Headers): Promise<PendingInvitation | null> {
  try {
    const value = readCookieValue(headers.get("cookie"), PENDING_INVITATION_COOKIE);
    if (!value || value.length > 4096) return null;
    const [payload, signature, ...rest] = value.split(".");
    if (!payload || !signature || rest.length) return null;
    if (
      !(await crypto.subtle.verify(
        "HMAC",
        await key(),
        bytes(signature),
        new TextEncoder().encode(`${purpose}:${payload}`)
      ))
    )
      return null;
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes(payload)));
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !("token" in parsed) ||
      typeof parsed.token !== "string" ||
      !parsed.token ||
      parsed.token.length > 512 ||
      !("returnTo" in parsed) ||
      typeof parsed.returnTo !== "string" ||
      invitationReturnTo(parsed.returnTo) !== parsed.returnTo ||
      !("challenge" in parsed) ||
      typeof parsed.challenge !== "string" ||
      !("expiresAt" in parsed) ||
      typeof parsed.expiresAt !== "number" ||
      parsed.expiresAt <= Date.now() / 1000 ||
      parsed.expiresAt > Date.now() / 1000 + TTL
    )
      return null;
    return {
      token: parsed.token,
      returnTo: parsed.returnTo,
      challenge: parsed.challenge,
      expiresAt: parsed.expiresAt,
    };
  } catch {
    return null;
  }
}
export const invitationCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: TTL,
});
