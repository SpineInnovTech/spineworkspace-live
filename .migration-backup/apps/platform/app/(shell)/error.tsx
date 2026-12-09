"use client";

import Link from "next/link";
import { useEffect } from "react";

/**
 * Console route error boundary. It fails closed: the failed view is replaced, the
 * rest of the shell stays usable, and the digest lets an operator correlate the
 * failure without exposing provider detail.
 */
export default function ConsoleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("console route error", error.digest ?? error.message);
  }, [error]);

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-1 p-4 sm:p-6 lg:p-7">
        <div className="mx-auto w-full max-w-[720px] rounded-lg border border-border bg-card p-6 shadow-sm">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Console error
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
            This view could not be rendered.
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            The rest of the console remains available. Nothing was written. Retry the view; if it
            fails again, share the reference below with your operator.
          </p>
          {error.digest ? (
            <p className="mt-3 font-mono text-xs text-muted-foreground">
              Reference: {error.digest}
            </p>
          ) : null}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Retry this view
            </button>
            <Link
              href="/"
              className="inline-flex min-h-10 items-center rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Back to Overview
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
