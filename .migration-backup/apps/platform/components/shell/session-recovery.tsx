import { Button, Panel } from "@spineworkspace/design-system/primitives";
import { consoleLoginPath } from "@/lib/console-login";

/** A persisted sidebar must never leave a failed page session looking empty. */
export function SessionRecovery() {
  const loginUrl = consoleLoginPath();
  return (
    <section className="px-4 py-4 lg:px-6" aria-labelledby="session-recovery-title">
      <Panel>
        <h1 id="session-recovery-title" className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          We couldn’t verify your session
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          This page could not load. Try again, or sign in to the Console again.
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
