import { platformLoginUrl } from "@/lib/platform-login";

/** A persisted sidebar must never leave a failed page session looking empty. */
export function SessionRecovery() {
  const loginUrl = platformLoginUrl(process.env.ONE_ACCESS_LOGIN_URL ?? null);
  return (
    <section
      className="m-6 rounded-xl border border-border bg-card p-6"
      aria-labelledby="session-recovery-title"
    >
      <h1 id="session-recovery-title" className="text-xl font-semibold">
        We couldn’t verify your session
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This page could not load. Try again, or sign in to continue to your workspace.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <a
          href=""
          className="inline-flex h-9 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground"
        >
          Try again
        </a>
        {loginUrl ? (
          <a
            href={loginUrl}
            className="inline-flex h-9 items-center rounded-md border border-border px-3 text-sm font-medium"
          >
            Sign in
          </a>
        ) : null}
      </div>
    </section>
  );
}
