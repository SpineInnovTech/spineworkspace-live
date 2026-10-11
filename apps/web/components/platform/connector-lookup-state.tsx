"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PlatformClientError } from "@/lib/platform/client";

/** A failed or pending connection read must never look like an empty catalog. */
export function ConnectorLookupState({ title, error, onRetry }: {
  title: string;
  error?: Error | null;
  onRetry: () => Promise<unknown>;
}) {
  const denied = error instanceof PlatformClientError && (error.status === 401 || error.status === 403);
  const needsSignIn = denied && error.status === 401;
  const message = !error
    ? "Loading connections…"
    : needsSignIn
      ? "Sign in to read your connections."
      : denied
        ? "Access denied. Your account can't read these connections."
        : "Connections are unavailable. Try again.";

  return (
    <section className="space-y-4 p-6">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p role={error ? "alert" : "status"} className="text-sm text-muted-foreground">{message}</p>
      {error && !denied ? (
        <Button variant="outline" onClick={() => { void onRetry().catch(() => {}); }}>Retry connections</Button>
      ) : needsSignIn ? (
        <Button asChild><Link href="/login">Sign in</Link></Button>
      ) : null}
    </section>
  );
}
