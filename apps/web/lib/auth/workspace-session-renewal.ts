import { SessionRenewalError } from "@spineworkspace/sdk/browser-session";
export { createSessionRenewal, SessionRenewalError, type RenewalStatus } from "@spineworkspace/sdk/browser-session";
import { automaticSessionMutationAvailable, sessionMutationGeneration, SESSION_END_CHANNEL, withSessionMutation } from "./session-mutation";
export { SESSION_END_CHANNEL } from "./session-mutation";

/** Browser renewal owns timing, not identity or membership authority. */
export async function renewWorkspaceSession(input: {
  authUrl: string; userId: string; tenantId: string; workspaceId: string; returnTo: string; signal: AbortSignal; generation?: string;
}): Promise<number> {
  if (!automaticSessionMutationAvailable()) throw new SessionRenewalError("sign-in-required");
  const generation = input.generation ?? sessionMutationGeneration()!;
  const denied = (status: number) => [400, 401, 403, 409].includes(status);
  const tokenResponse = await fetch(`${input.authUrl}/token`, {
    credentials: "include", cache: "no-store", signal: input.signal,
  });
  if (!tokenResponse.ok) throw new SessionRenewalError(denied(tokenResponse.status) ? "sign-in-required" : "unavailable");
  const token = (await tokenResponse.json() as { token?: unknown }).token;
  if (typeof token !== "string" || token.split(".").length !== 3) throw new SessionRenewalError("sign-in-required");
  if (input.signal.aborted) throw new DOMException("Aborted", "AbortError");
  const response = await withSessionMutation(() => fetch("/api/auth/session", {
    method: "POST", credentials: "same-origin", cache: "no-store", signal: input.signal,
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ credential: token, intent: "renewal", expectedUserId: input.userId,
      requestedTenantId: input.tenantId, expectedWorkspaceId: input.workspaceId, returnTo: input.returnTo }),
  }), { automatic: true, signal: input.signal, generation }).catch(error => {
    if (error instanceof Error && ["session_generation_changed", "session_coordination_unavailable"].includes(error.message))
      throw new SessionRenewalError("sign-in-required");
    throw error;
  });
  if (!response.ok) throw new SessionRenewalError(denied(response.status) ? "sign-in-required" : "unavailable");
  const result = await response.json() as { authenticated?: boolean; userId?: string; tenantId?: string; workspaceId?: string; expiresAt?: number };
  if (result.authenticated !== true || result.userId !== input.userId || result.tenantId !== input.tenantId
    || result.workspaceId !== input.workspaceId
    || !Number.isSafeInteger(result.expiresAt) || (result.expiresAt ?? 0) <= 0) throw new SessionRenewalError("sign-in-required");
  return result.expiresAt!;
}

const activeStops = new Set<() => Promise<void>>();
export function registerSessionRenewal(stop: () => Promise<void>): () => void {
  activeStops.add(stop);
  return () => { activeStops.delete(stop); };
}

/** Drain renewal before DELETE so a late exchange cannot restore the app cookie. */
export async function stopSessionRenewals(): Promise<void> {
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(SESSION_END_CHANNEL, `${Date.now()}:${Math.random()}`); }
    catch { /* Storage can be disabled; local cancellation still applies. */ }
  }
  if (typeof window !== "undefined" && typeof BroadcastChannel !== "undefined") {
    try {
      const channel = new BroadcastChannel(SESSION_END_CHANNEL);
      channel.postMessage("end-session"); channel.close();
    } catch { /* Restricted browser contexts still drain local renewal. */ }
  }
  await Promise.allSettled([...activeStops].map(stop => stop()));
}
