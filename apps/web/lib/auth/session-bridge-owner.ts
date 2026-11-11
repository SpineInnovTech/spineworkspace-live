import { isSessionBridgeRequest, sameBrowserSessionScope, SESSION_BRIDGE_RESPONSE, SESSION_BRIDGE_ENDED,
  type BrowserSessionScope, type SessionBridgeResponse } from "@spineworkspace/sdk/browser-session";
import { endSession } from "@/lib/spineworkspace/auth";
import { getNeonAuthClient } from "./neon-client";
import { sessionMutationGeneration } from "./session-mutation";
import { registerSessionRenewal, renewWorkspaceSession, SESSION_END_CHANNEL, SessionRenewalError } from "./workspace-session-renewal";

async function readScope(scope: BrowserSessionScope, signal: AbortSignal): Promise<number> {
  const response = await fetch("/api/auth/session", { credentials: "same-origin", cache: "no-store", signal });
  if (!response.ok) throw new SessionRenewalError([401, 403].includes(response.status) ? "sign-in-required" : "unavailable");
  const body = await response.json() as Partial<BrowserSessionScope> & { authenticated?: boolean; expiresAt?: number };
  if (!body.authenticated || !sameBrowserSessionScope(scope, { userId: body.userId ?? "", tenantId: body.tenantId ?? "", workspaceId: body.workspaceId ?? "" })
    || !Number.isSafeInteger(body.expiresAt) || body.expiresAt! <= Math.floor(Date.now() / 1000)) throw new SessionRenewalError("sign-in-required");
  return body.expiresAt!;
}

/** All shared-cookie writes run at the canonical auth origin, including other frontends. */
export function mountSessionBridgeOwner(input: { authUrl: string | null; allowedOrigins: readonly string[] }): () => void {
  if (window.parent === window) return () => {};
  const active = new Map<string, { controller: AbortController; task: Promise<void> }>();
  const parents = new Set<string>();
  let closed = false;
  const send = (origin: string, response: SessionBridgeResponse) => { if (!closed) window.parent.postMessage(response, origin); };
  const stop = async () => { for (const pending of active.values()) pending.controller.abort(); await Promise.allSettled([...active.values()].map(value => value.task)); };
  const unregister = registerSessionRenewal(stop);
  const receive = (event: MessageEvent<unknown>) => {
    if (closed || event.source !== window.parent || !input.allowedOrigins.includes(event.origin) || !isSessionBridgeRequest(event.data)) return;
    const { id, action, scope } = event.data;
    parents.add(event.origin);
    if (action === "cancel") { active.get(id)?.controller.abort(); return; }
    if (active.has(id)) return;
    if (active.size >= 4) { send(event.origin, { type: SESSION_BRIDGE_RESPONSE, id, scope, status: "unavailable" }); return; }
    const controller = new AbortController();
    // Capture the generation before issuer I/O, so a concurrent logout or
    // explicit account change makes the later cookie exchange fail closed.
    const generation = sessionMutationGeneration() ?? undefined;
    const task = Promise.resolve().then(async () => {
      try {
        if (controller.signal.aborted) return;
        if (action === "logout") {
          // Do not include this logout in the renewal drain: it must cancel
          // pending renewals before acquiring the shared mutation lock.
          active.delete(id);
          await endSession({
            verifyCurrentSession: async () => { await readScope(scope, controller.signal); },
            signOutIdentity: async () => {
              const client = getNeonAuthClient();
              if (!client) throw new SessionRenewalError("unavailable");
              const result = await client.auth.signOut({});
              if (result?.error) throw new SessionRenewalError("unavailable");
            },
          });
          send(event.origin, { type: SESSION_BRIDGE_RESPONSE, id, scope, status: "signed-out" });
          return;
        }
        const expiresAt = action === "status" ? await readScope(scope, controller.signal)
          : input.authUrl ? await renewWorkspaceSession({ ...scope, authUrl: input.authUrl, signal: controller.signal, generation, returnTo: "/workspace" })
          : (() => { throw new SessionRenewalError("unavailable"); })();
        if (!controller.signal.aborted) send(event.origin, { type: SESSION_BRIDGE_RESPONSE, id, scope, status: action === "renew" ? "renewed" : "current", expiresAt });
      } catch (error) {
        if (!controller.signal.aborted) send(event.origin, { type: SESSION_BRIDGE_RESPONSE, id, scope,
          status: error instanceof SessionRenewalError ? error.status : "unavailable" });
      } finally { active.delete(id); }
    });
    active.set(id, { controller, task });
  };
  const ended = () => {
    for (const pending of active.values()) pending.controller.abort();
    for (const origin of parents) window.parent.postMessage({ type: SESSION_BRIDGE_ENDED }, origin);
  };
  const storage = (event: StorageEvent) => { if (event.key === SESSION_END_CHANNEL && event.newValue) ended(); };
  let channel: BroadcastChannel | null = null;
  try { if (typeof BroadcastChannel !== "undefined") channel = new BroadcastChannel(SESSION_END_CHANNEL); }
  catch { /* Browser storage events remain a same-origin coordination signal. */ }
  if (channel) channel.onmessage = event => { if (event.data === "end-session") ended(); };
  window.addEventListener("message", receive);
  window.addEventListener("storage", storage);
  return () => { closed = true; unregister(); window.removeEventListener("message", receive); window.removeEventListener("storage", storage); channel?.close(); void stop(); };
}
