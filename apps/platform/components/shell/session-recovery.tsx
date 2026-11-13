import { Button, Panel } from "@spineworkspace/design-system";
import { platformLoginUrl } from "@/lib/platform-login";

/** A persisted sidebar must never leave a failed page session looking empty. */
export function SessionRecovery() {
  const loginUrl = platformLoginUrl(process.env.ONE_ACCESS_LOGIN_URL ?? null);
  return (
    <section className="m-6" aria-labelledby="session-recovery-title">
      <Panel>
        <h1 id="session-recovery-title" className="text-xl font-semibold">
          We couldn’t verify your session
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This page could not load. Try again, or sign in to continue to your workspace.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild>
            <a href="">Try again</a>
          </Button>
          {loginUrl ? (
            <Button asChild variant="outline">
              <a href={loginUrl}>Sign in</a>
            </Button>
          ) : null}
        </div>
      </Panel>
    </section>
  );
}
