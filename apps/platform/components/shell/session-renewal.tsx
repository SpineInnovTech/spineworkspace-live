"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { mutate } from "swr";
import { createBrowserSessionBridge, createSessionRenewal, type BrowserSessionScope, type RenewalStatus } from "@spineworkspace/sdk/browser-session";
import { registerConsoleSessionBridge } from "@/lib/session-renewal";
import { Button } from "@spineworkspace/design-system/primitives";
import { platformLoginUrl } from "@/lib/platform-login";

/** Keeps the mounted Work/page intact while the auth owner renews its credential. */
export function PlatformSessionRenewal({ scope, ownerOrigin, loginUrl }: {
  scope: BrowserSessionScope; ownerOrigin: string | null; loginUrl: string | null;
}) {
  const [status, setStatus] = useState<RenewalStatus>("ready");
  const [attempt, setAttempt] = useState(0);
  const retry = useRef<() => Promise<void>>(async () => {});
  const router = useRouter();
  useEffect(() => {
    retry.current = async () => setAttempt(value => value + 1);
    if (!ownerOrigin) { setStatus("unavailable"); return; }
    let disposed = false;
    let controller: ReturnType<typeof createSessionRenewal> | undefined;
    setStatus("ready");
    let bridge: ReturnType<typeof createBrowserSessionBridge>;
    try {
      bridge = createBrowserSessionBridge({ ownerOrigin,
        scope: { userId: scope.userId, tenantId: scope.tenantId, workspaceId: scope.workspaceId },
        onSessionEnded: () => { void controller?.stop(); if (!disposed) setStatus("sign-in-required"); },
      });
    } catch { setStatus("unavailable"); return; }
    const unregister = registerConsoleSessionBridge(bridge);
    const wake = () => { void controller?.wake(); };
    const start = async () => {
      try {
        const current = await bridge.status();
        if (disposed) return;
        controller = createSessionRenewal({
          expiresAt: current.status === "current" ? current.expiresAt! : Math.floor(Date.now() / 1000) - 1,
          visible: () => document.visibilityState !== "hidden", onStatus: setStatus,
          renew: signal => bridge.renew(signal),
          onRenewed: wasExpired => { if (wasExpired) { void mutate(() => true); router.refresh(); } },
        });
        retry.current = controller.retry; controller.start();
      } catch { if (!disposed) setStatus("unavailable"); }
    };
    void start();
    window.addEventListener("focus", wake); document.addEventListener("visibilitychange", wake);
    return () => {
      disposed = true; unregister(); retry.current = async () => {};
      window.removeEventListener("focus", wake); document.removeEventListener("visibilitychange", wake);
      void controller?.stop(); bridge.close();
    };
  }, [ownerOrigin, scope.userId, scope.tenantId, scope.workspaceId, router, attempt]);
  if (status === "ready" || status === "renewing") return null;
  return <section role="alert" aria-label="Platform session" className="m-4 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm leading-6">
    <p className="flex-1">{status === "sign-in-required" ? "Your session needs a new sign-in. Your current work remains open." : "We couldn't renew your session. Check your connection and try again."}</p>
    {status === "unavailable" ? <Button type="button" variant="outline" onClick={() => void retry.current()}>Try again</Button> : null}
    {loginUrl ? <Button asChild><a href={loginUrl} onClick={event => {
      const destination = platformLoginUrl(loginUrl, window.location.pathname + window.location.search + window.location.hash);
      if (destination) event.currentTarget.href = destination;
    }}>Sign in</a></Button> : null}
  </section>;
}
