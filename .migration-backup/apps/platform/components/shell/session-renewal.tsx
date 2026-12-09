"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { mutate } from "swr";
import { createSessionRenewal, SessionRenewalError, type RenewalStatus } from "@spineworkspace/sdk/browser-session";
import { Button } from "@spineworkspace/design-system/primitives";
import { consoleLoginPath } from "@/lib/console-login";
import { consolePath } from "@/lib/console-path";

/**
 * Renew the Console's own session (ADR-2026-11-20-01): fetch a fresh One Auth
 * credential and exchange it with the Console. The sign-in time and the
 * 8-hour end never move; past that, the administrator signs in again.
 */
export async function renewConsoleSession(authUrl: string, signal: AbortSignal): Promise<number> {
  let token: unknown;
  try {
    const response = await fetch(`${authUrl}/token`, { credentials: "include", cache: "no-store", signal });
    if (response.status === 401 || response.status === 403) throw new SessionRenewalError("sign-in-required");
    if (!response.ok) throw new SessionRenewalError("unavailable");
    token = ((await response.json().catch(() => null)) as { token?: unknown } | null)?.token;
  } catch (error) {
    throw error instanceof SessionRenewalError ? error : new SessionRenewalError("unavailable");
  }
  if (typeof token !== "string" || token.split(".").length !== 3) throw new SessionRenewalError("sign-in-required");
  let response: Response;
  try {
    response = await fetch(consolePath("/api/v1/auth/session"), {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ credential: token, intent: "renewal" }),
      signal,
    });
  } catch {
    throw new SessionRenewalError("unavailable");
  }
  if (response.status === 401 || response.status === 403) throw new SessionRenewalError("sign-in-required");
  if (!response.ok) throw new SessionRenewalError("unavailable");
  const body = (await response.json().catch(() => null)) as { credentialExpiresAt?: unknown } | null;
  if (typeof body?.credentialExpiresAt !== "number") throw new SessionRenewalError("unavailable");
  return body.credentialExpiresAt;
}

async function currentExpiry(): Promise<number> {
  const response = await fetch(consolePath("/api/v1/auth/session"), { credentials: "same-origin", cache: "no-store" });
  const body = (await response.json().catch(() => null)) as { credentialExpiresAt?: unknown } | null;
  // Unknown or ended: schedule an immediate renewal attempt, which reports the outcome.
  return response.ok && typeof body?.credentialExpiresAt === "number"
    ? body.credentialExpiresAt
    : Math.floor(Date.now() / 1000) - 1;
}

/** Keeps the open page intact while the Console renews its credential. */
export function PlatformSessionRenewal({ authUrl }: { authUrl: string | null }) {
  const [status, setStatus] = useState<RenewalStatus>("ready");
  const [attempt, setAttempt] = useState(0);
  const retry = useRef<() => Promise<void>>(async () => {});
  const router = useRouter();
  useEffect(() => {
    retry.current = async () => setAttempt((value) => value + 1);
    if (!authUrl) {
      setStatus("unavailable");
      return;
    }
    let disposed = false;
    let controller: ReturnType<typeof createSessionRenewal> | undefined;
    setStatus("ready");
    const wake = () => {
      void controller?.wake();
    };
    void (async () => {
      try {
        const expiresAt = await currentExpiry();
        if (disposed) return;
        controller = createSessionRenewal({
          expiresAt,
          visible: () => document.visibilityState !== "hidden",
          onStatus: setStatus,
          renew: (signal) => renewConsoleSession(authUrl, signal),
          onRenewed: (wasExpired) => {
            if (wasExpired) {
              void mutate(() => true);
              router.refresh();
            }
          },
        });
        retry.current = controller.retry;
        controller.start();
      } catch {
        if (!disposed) setStatus("unavailable");
      }
    })();
    window.addEventListener("focus", wake);
    document.addEventListener("visibilitychange", wake);
    return () => {
      disposed = true;
      retry.current = async () => {};
      window.removeEventListener("focus", wake);
      document.removeEventListener("visibilitychange", wake);
      void controller?.stop();
    };
  }, [authUrl, router, attempt]);
  if (status === "ready" || status === "renewing") return null;
  return (
    <section
      role="alert"
      aria-label="Console session"
      className="m-4 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm leading-6"
    >
      <p className="flex-1">
        {status === "sign-in-required"
          ? "Your Console session has ended. Sign in again; this page stays open."
          : "We couldn't renew your Console session. Check your connection and try again."}
      </p>
      {status === "unavailable" ? (
        <Button type="button" variant="outline" onClick={() => void retry.current()}>
          Try again
        </Button>
      ) : null}
      <Button asChild>
        <a
          href={consoleLoginPath()}
          onClick={(event) => {
            event.currentTarget.href = consoleLoginPath(
              window.location.pathname + window.location.search + window.location.hash
            );
          }}
        >
          Sign in
        </a>
      </Button>
    </section>
  );
}
