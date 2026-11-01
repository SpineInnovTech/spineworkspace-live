import { automaticSessionMutationAvailable, sessionMutationGeneration, SESSION_END_CHANNEL, withSessionMutation } from "./session-mutation";
export { SESSION_END_CHANNEL } from "./session-mutation";

/** Browser renewal owns timing, not identity or membership authority. */
export type RenewalStatus = "ready" | "renewing" | "unavailable" | "sign-in-required";
export class SessionRenewalError extends Error {
  constructor(readonly status: "unavailable" | "sign-in-required") { super(status); }
}

export async function renewWorkspaceSession(input: {
  authUrl: string; userId: string; tenantId: string; returnTo: string; signal: AbortSignal; generation?: string;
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
      requestedTenantId: input.tenantId, returnTo: input.returnTo }),
  }), { automatic: true, signal: input.signal, generation }).catch(error => {
    if (error instanceof Error && ["session_generation_changed", "session_coordination_unavailable"].includes(error.message))
      throw new SessionRenewalError("sign-in-required");
    throw error;
  });
  if (!response.ok) throw new SessionRenewalError(denied(response.status) ? "sign-in-required" : "unavailable");
  const result = await response.json() as { authenticated?: boolean; userId?: string; tenantId?: string; expiresAt?: number };
  if (result.authenticated !== true || result.userId !== input.userId || result.tenantId !== input.tenantId
    || !Number.isSafeInteger(result.expiresAt) || (result.expiresAt ?? 0) <= 0) throw new SessionRenewalError("sign-in-required");
  return result.expiresAt!;
}

const RENEW_BEFORE_MS = 60_000;
const MIN_ATTEMPT_MS = 30_000;
const MAX_AUTOMATIC_FAILURES = 3;
const REQUEST_TIMEOUT_MS = 15_000;

/** Single flight, bounded retries, and explicit wake-up after a sleeping tab. */
export function createSessionRenewal(input: {
  expiresAt: number;
  renew: (signal: AbortSignal) => Promise<number>;
  visible: () => boolean;
  onStatus: (status: RenewalStatus) => void;
  onRenewed?: (wasExpired: boolean) => void;
}) {
  let expiry = input.expiresAt * 1000;
  let stopped = false, denied = false, failures = 0;
  let nextAttempt = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let abort: AbortController | undefined;
  let inFlight: Promise<void> | null = null;
  const clear = () => { if (timer !== undefined) clearTimeout(timer); timer = undefined; };
  const schedule = (delay = expiry - Date.now() - RENEW_BEFORE_MS) => {
    clear();
    if (stopped || denied || failures >= MAX_AUTOMATIC_FAILURES) return;
    timer = setTimeout(() => { void attempt(false); }, Math.max(delay, nextAttempt - Date.now(), 0));
  };
  function attempt(manual: boolean): Promise<void> {
    if (stopped || denied || inFlight) return inFlight ?? Promise.resolve();
    if (!input.visible()) return Promise.resolve();
    if (Date.now() < nextAttempt) return Promise.resolve();
    if (!manual && failures >= MAX_AUTOMATIC_FAILURES) return Promise.resolve();
    if (!manual && Date.now() < expiry - RENEW_BEFORE_MS) { schedule(); return Promise.resolve(); }
    clear();
    nextAttempt = Date.now() + MIN_ATTEMPT_MS;
    const wasExpired = Date.now() >= expiry;
    abort = new AbortController();
    const signal = abort.signal;
    const timeout = setTimeout(() => abort?.abort(), REQUEST_TIMEOUT_MS);
    input.onStatus("renewing");
    inFlight = (async () => {
      try {
        const renewed = (await Promise.resolve().then(() => {
          if (signal.aborted) throw new DOMException("Aborted", "AbortError");
          return input.renew(signal);
        })) * 1000;
        if (stopped) return;
        // A cached/non-advancing JWT must not cause an immediate refresh loop.
        if (!Number.isFinite(renewed) || renewed <= expiry || renewed <= Date.now() + RENEW_BEFORE_MS)
          throw new SessionRenewalError("unavailable");
        expiry = renewed; failures = 0;
        input.onStatus("ready");
        input.onRenewed?.(wasExpired);
        schedule();
      } catch (error) {
        if (stopped) return;
        denied = error instanceof SessionRenewalError && error.status === "sign-in-required";
        failures += 1;
        input.onStatus(denied ? "sign-in-required" : "unavailable");
        const delay = MIN_ATTEMPT_MS * 2 ** (failures - 1);
        nextAttempt = Date.now() + delay;
        schedule(delay);
      } finally {
        clearTimeout(timeout); inFlight = null; abort = undefined;
      }
    })();
    return inFlight;
  }
  return {
    start: () => schedule(),
    wake: () => attempt(false),
    retry: () => attempt(true),
    stop: async () => { stopped = true; clear(); abort?.abort(); await inFlight; },
  };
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
