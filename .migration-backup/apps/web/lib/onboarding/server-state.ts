/**
 * Onboarding server state — signed, httpOnly, edge-compatible.
 *
 * This cookie describes progress only. Verified membership and projection
 * authorization remain server-side. A saved profile permits workspace entry;
 * organization schema readiness is verified independently by its owning API.
 */

import { getCorrelationId, traceHeaders } from "@/lib/trace";

export const ONBOARDING_COOKIE = "iw_onboarding";
const ONBOARDING_VERSION = 1;

export interface OnboardingServerState {
  v: number;
  tenantId: string | null;
  principalId?: string | null;
  /** Verified profile progress, separate from complete organization setup. */
  profileReady?: boolean;
  /** Per-step completion from lib/onboarding state machine. */
  steps: Record<string, { completed: boolean; skipped: boolean }>;
  profile: {
    name?: string;
    email?: string;
    role?: string;
    department?: string;
    industry?: string;
    /** Later phases persist additional durable preferences (posture, depth, hydration outcome). */
    [key: string]: unknown;
  } | null;
  completed: boolean;
  updatedAt: string;
}

export class OnboardingConfigurationError extends Error {
  constructor() {
    super("Onboarding signing is not configured");
    this.name = "OnboardingConfigurationError";
  }
}

function secret(): string {
  const configured = process.env.IW_ONBOARDING_SECRET || process.env.SESSION_SECRET;
  if (configured && configured !== "dev-onboarding-secret-do-not-use-in-prod") return configured;
  if (process.env.NODE_ENV === "production") throw new OnboardingConfigurationError();
  return "dev-onboarding-secret-do-not-use-in-prod";
}

export function assertOnboardingConfigured(): void {
  secret();
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function hmacKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

async function sign(payload: string): Promise<string> {
  const key = await hmacKey();
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return toBase64Url(new Uint8Array(sig));
}

export async function encodeOnboardingState(
  state: Omit<OnboardingServerState, "v" | "updatedAt"> & { updatedAt?: string }
): Promise<string> {
  const full: OnboardingServerState = {
    ...state,
    v: ONBOARDING_VERSION,
    updatedAt: state.updatedAt ?? new Date().toISOString(),
  };
  const payload = toBase64Url(new TextEncoder().encode(JSON.stringify(full)));
  const signature = await sign(payload);
  return `${payload}.${signature}`;
}

export async function decodeOnboardingState(
  cookieValue: string | undefined
): Promise<OnboardingServerState | null> {
  if (!cookieValue || !cookieValue.includes(".")) return null;
  const [payload, signature] = cookieValue.split(".");
  if (!payload || !signature) return null;

  try {
    const key = await hmacKey();
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      fromBase64Url(signature) as BufferSource,
      new TextEncoder().encode(payload)
    );
    if (!valid) return null;

    const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    if (parsed?.v !== ONBOARDING_VERSION) return null;
    return parsed as OnboardingServerState;
  } catch {
    return null;
  }
}

export function onboardingCookieOptions(maxAgeSeconds = 60 * 60 * 24 * 30) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

/**
 * Forward onboarding progress to the tenants service (durable truth).
 * Best-effort: the cookie is already authoritative for the edge guard; a
 * failed sync is retried by the next POST — never fabricated as success.
 */
export async function syncOnboardingToTenantsService(
  gatewayOrigin: string,
  tenantId: string,
  state: OnboardingServerState
): Promise<boolean> {
  try {
    const res = await fetch(`${gatewayOrigin}/api/v1/tenants/${tenantId}/onboarding`, {
      method: "PUT",
      headers: {
        "content-type": "application/json",
        "x-tenant-id": tenantId,
        "x-correlation-id": getCorrelationId(),
        ...traceHeaders("PUT"),
      },
      body: JSON.stringify({
        steps: state.steps,
        completed: state.completed,
        profile: state.profile ?? undefined,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
