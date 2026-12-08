"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-background font-sans text-foreground antialiased">
        <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-16">
          <div className="w-full max-w-lg space-y-6 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Console failure
            </p>
            <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              The console could not start.
            </h1>
            <p className="text-pretty text-sm leading-6 text-muted-foreground">
              No workspace data was changed. Retry once; if the failure repeats, share the reference
              below with your operator.
            </p>
            {error.digest ? (
              <p className="font-mono text-xs text-muted-foreground">Reference: {error.digest}</p>
            ) : null}
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Retry
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
