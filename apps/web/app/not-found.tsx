import Link from "next/link";

export const metadata = {
  title: "Page not found — SpineWorkspace",
};

/**
 * App Router not-found boundary for the Workbench origin.
 * Without this file, Next/Turbopack surfaces
 * `PageNotFoundError: route not found /_not-found/page` (ENOENT) as a 500
 * instead of a real 404 — including when the root redirect fails mid-settle.
 */
export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-6 py-16 text-foreground">
      <div className="w-full max-w-lg space-y-6 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          404 · Not found
        </p>
        <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          This page does not exist.
        </h1>
        <p className="text-pretty text-sm leading-6 text-muted-foreground">
          The address may have moved, or the link may be from an older Workbench
          version. Nothing was changed on your workspace. Use a known destination
          below.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Go to My Work
          </Link>
          <Link
            href="/workspace/my-work"
            className="inline-flex min-h-10 items-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Open Workbench
          </Link>
        </div>
      </div>
    </main>
  );
}
