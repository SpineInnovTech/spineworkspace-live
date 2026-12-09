import "server-only";

import { cookies } from "next/headers";
import { consoleBasePath } from "@/lib/console-path";

/**
 * Platform Console session (ADR-2026-11-20-01).
 *
 * The Console signs administrators in on its own host. One Auth (Neon Auth)
 * stays the only identity authority and the Gateway the only membership and
 * role authority: the Console keeps the verified One Auth credential and the
 * Gateway re-verifies it on every request. The session boundary is the
 * Console's own:
 *
 * - host-only cookies on the Console origin, never shared with the Workbench;
 * - SameSite=Strict;
 * - an absolute lifetime counted from sign-in that renewal cannot extend;
 * - changes require a sign-in within CONSOLE_RECENT_SIGN_IN_SECONDS.
 *
 * The state cookie is signed and bound to the exact credential beside it. It
 * carries the selected organization as a hint the Gateway re-checks, never as
 * authority.
 */

export const CONSOLE_CREDENTIAL_COOKIE = "spine_console_session";
export const CONSOLE_STATE_COOKIE = "spine_console_state";
export const CONSOLE_SESSION_MAX_SECONDS = 8 * 60 * 60;
export const CONSOLE_RECENT_SIGN_IN_SECONDS = 15 * 60;
const PURPOSE = "platform-console-session-v1";
const MAX_COOKIE_LENGTH = 4096;

export interface ConsoleSessionState {
  principalId: string;
  tenantId: string;
  /** SHA-256 (hex) of the One Auth credential this state belongs to. */
  credentialBinding: string;
  /** Unix seconds of the last interactive sign-in. Renewal never moves it. */
  signedInAt: number;
  /** Unix seconds after which the session ends, whatever the credential says. */
  expiresAt: number;
  /** Unix seconds at which the stored One Auth credential expires. */
  credentialExpiresAt: number;
}

export interface ConsoleSession {
  credential: string;
  state: ConsoleSessionState;
}

function signingSecret(): string | null {
  const secret = process.env.IW_ONBOARDING_SECRET || process.env.SESSION_SECRET;
  return secret && secret.length >= 16 ? secret : null;
}

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4)), (c) => c.charCodeAt(0));
}

async function hmacKey(secret: string, usage: "sign" | "verify"): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [usage]);
}

export function stripBearer(credential: string): string {
  return credential.replace(/^Bearer\s+/i, "").trim();
}

export async function credentialBinding(credential: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(stripBearer(credential)));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function isText(value: unknown, max = 200): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= max;
}

function isSeconds(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export async function encodeConsoleState(state: ConsoleSessionState): Promise<string> {
  const secret = signingSecret();
  if (!secret) throw new Error("console_session_unconfigured");
  const payload = base64Url(new TextEncoder().encode(JSON.stringify(state)));
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret, "sign"), new TextEncoder().encode(`${PURPOSE}:${payload}`));
  return `${payload}.${base64Url(new Uint8Array(signature))}`;
}

/**
 * Verify the signature, the binding to `credential` and the absolute lifetime.
 * Anything unexpected yields null: a missing or altered cookie is no session.
 */
export async function decodeConsoleState(
  value: string | undefined,
  credential: string,
  now = Math.floor(Date.now() / 1000)
): Promise<ConsoleSessionState | null> {
  const secret = signingSecret();
  if (!secret || !value || value.length > MAX_COOKIE_LENGTH) return null;
  try {
    const [payload, signature, extra] = value.split(".");
    if (!payload || !signature || extra !== undefined) return null;
    const valid = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(secret, "verify"),
      fromBase64Url(signature) as BufferSource,
      new TextEncoder().encode(`${PURPOSE}:${payload}`)
    );
    if (!valid) return null;
    const decoded: unknown = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    if (!decoded || typeof decoded !== "object") return null;
    const state = decoded as Partial<ConsoleSessionState>;
    if (
      !isText(state.principalId) ||
      !isText(state.tenantId) ||
      typeof state.credentialBinding !== "string" ||
      !/^[a-f0-9]{64}$/.test(state.credentialBinding) ||
      !isSeconds(state.signedInAt) ||
      !isSeconds(state.expiresAt) ||
      !isSeconds(state.credentialExpiresAt) ||
      state.expiresAt - state.signedInAt > CONSOLE_SESSION_MAX_SECONDS ||
      state.expiresAt <= now ||
      state.credentialExpiresAt <= now
    )
      return null;
    if ((await credentialBinding(credential)) !== state.credentialBinding) return null;
    return state as ConsoleSessionState;
  } catch {
    return null;
  }
}

export function isRecentSignIn(state: ConsoleSessionState, now = Math.floor(Date.now() / 1000)): boolean {
  return now - state.signedInAt <= CONSOLE_RECENT_SIGN_IN_SECONDS;
}

export function consoleCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: consoleBasePath() || "/",
    maxAge: Math.max(0, Math.floor(maxAge)),
  };
}

/** The Console session from this request's cookies, or null. Gateway verification is separate. */
export async function readConsoleSession(): Promise<ConsoleSession | null> {
  const jar = await cookies();
  const credential = jar.get(CONSOLE_CREDENTIAL_COOKIE)?.value;
  if (!credential || credential.length > MAX_COOKIE_LENGTH) return null;
  const state = await decodeConsoleState(jar.get(CONSOLE_STATE_COOKIE)?.value, credential);
  return state ? { credential, state } : null;
}

/** Methods that change state require a recent interactive sign-in. */
export function isChangeRequest(request: Request): boolean {
  return !["GET", "HEAD", "OPTIONS"].includes(request.method.toUpperCase());
}
