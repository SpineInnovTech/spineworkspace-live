"use client";

import Link from "next/link";
import { AlertTriangle, Lock, Plug } from "lucide-react";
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
  const Icon = !error ? Plug : denied ? Lock : AlertTriangle;

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6 p-6">
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-muted-foreground">Platform</p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <span
            className={
              error && !denied
                ? "flex h-9 w-9 items-center justify-center rounded-lg bg-destructive/10 text-destructive"
                : "flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary"
            }
          >
            <Icon className="h-4 w-4" aria-hidden />
          </span>
          <p role={error ? "alert" : "status"} className="text-sm font-medium text-foreground">
            {message}
          </p>
          <div className="ml-auto">
            {error && !denied ? (
              <Button variant="outline" size="sm" onClick={() => { void onRetry().catch(() => {}); }}>
                Retry connections
              </Button>
            ) : needsSignIn ? (
              <Button asChild size="sm"><Link href="/login">Sign in</Link></Button>
            ) : null}
          </div>
        </div>
        {!error ? (
          <ul aria-hidden className="divide-y divide-border">
            {[0, 1, 2].map((row) => (
              <li key={row} className="flex items-center gap-4 px-5 py-4">
                <span className="h-9 w-9 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />
                <span className="flex-1 space-y-2">
                  <span className="block h-3.5 w-40 animate-pulse rounded bg-muted motion-reduce:animate-none" />
                  <span className="block h-3 w-64 max-w-full animate-pulse rounded bg-muted motion-reduce:animate-none" />
                </span>
                <span className="h-6 w-24 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
