import Link from "next/link";

export const metadata = {
  title: "Page not found — SpineWorkspace Platform",
};

/**
 * Real 404 for the console origin. Rendered outside the authenticated shell, so it
 * offers only public, safe destinations and never leaks workspace information.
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
          The address may have moved, or the link may be from an older console version. Nothing was
          changed. Use a known destination below, or sign in again to verify your workspace.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Go to Overview
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-10 items-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Sign in
          </Link>
          <a
            href="https://docs.spineworkspace.com"
            className="inline-flex min-h-10 items-center rounded-md px-4 text-sm font-medium text-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Documentation
          </a>
        </div>
      </div>
    </main>
  );
}
