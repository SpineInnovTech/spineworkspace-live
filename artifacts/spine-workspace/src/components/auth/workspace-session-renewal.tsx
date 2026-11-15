"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { neonAuthPublicUrl } from "@/lib/auth/neon-client";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { sessionMutationGeneration } from "@/lib/auth/session-mutation";
import {
  createSessionRenewal, registerSessionRenewal, renewWorkspaceSession,
  SESSION_END_CHANNEL, type RenewalStatus,
} from "@/lib/auth/workspace-session-renewal";

/** Mounted only after the server has verified this workspace membership. */
export function WorkspaceSessionRenewal({ userId, tenantId, workspaceId, expiresAt }: {
  userId: string; tenantId: string; workspaceId: string | null; expiresAt: number | null;
}) {
  const [status, setStatus] = useState<RenewalStatus>("ready");
  const retry = useRef<() => Promise<void>>(async () => {});
  const router = useRouter();
  const { refreshIdentity } = useAuthenticatedUser();
  useEffect(() => {
    const authUrl = neonAuthPublicUrl();
    if (!authUrl || !expiresAt || !workspaceId) return;
    const generation = sessionMutationGeneration() ?? undefined;
    const renewal = createSessionRenewal({
      expiresAt, visible: () => document.visibilityState !== "hidden", onStatus: setStatus,
      renew: signal => renewWorkspaceSession({ authUrl, userId, tenantId, workspaceId, signal, generation,
        returnTo: window.location.pathname + window.location.search + window.location.hash }),
      onRenewed: wasExpired => {
        // Preserve drafts during routine renewal; recover server-rendered state
        // after sleep without navigating to a different workspace.
        if (wasExpired) { void refreshIdentity(); router.refresh(); }
      },
    });
    const unregister = registerSessionRenewal(renewal.stop);
    const wake = () => { void renewal.wake(); };
    let channel: BroadcastChannel | null = null;
    try { if (typeof BroadcastChannel !== "undefined") channel = new BroadcastChannel(SESSION_END_CHANNEL); }
    catch { /* The storage event still supports restricted browser contexts. */ }
    const ended = () => { void renewal.stop(); setStatus("sign-in-required"); };
    if (channel) channel.onmessage = event => {
      if (event.data === "end-session") ended();
    };
    const storage = (event: StorageEvent) => { if (event.key === SESSION_END_CHANNEL && event.newValue) ended(); };
    retry.current = renewal.retry;
    window.addEventListener("focus", wake);
    window.addEventListener("storage", storage);
    document.addEventListener("visibilitychange", wake);
    renewal.start();
    return () => {
      unregister(); retry.current = async () => {};
      window.removeEventListener("focus", wake); document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("storage", storage);
      channel?.close(); void renewal.stop();
    };
  }, [userId, tenantId, workspaceId, expiresAt, refreshIdentity, router]);
  if (status === "ready" || status === "renewing") return null;
  const next = typeof window === "undefined" ? "/workspace" : window.location.pathname + window.location.search + window.location.hash;
  return <section role="alert" aria-label="Workspace session" className="m-4 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground">
    <p className="flex-1">{status === "sign-in-required"
      ? "Your session needs a new sign-in before you can continue."
      : "We couldn't renew your session. Check your connection and try again."}</p>
    {status === "unavailable" ? <button type="button" className="min-h-11 px-2 font-medium text-foreground underline underline-offset-4" onClick={() => void retry.current()}>Try again</button> : null}
    <a href={`/login?next=${encodeURIComponent(next)}`} className="min-h-11 inline-flex items-center px-2 font-medium text-foreground underline underline-offset-4">Sign in</a>
  </section>;
}
