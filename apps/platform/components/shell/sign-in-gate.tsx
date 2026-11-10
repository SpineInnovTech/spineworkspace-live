import { platformLoginUrl } from "@/lib/platform-login";
import { LogoMark, Panel } from "@spineworkspace/design-system";

/**
 * Rendered when production receives no One Access session. One Auth is the
 * authentication authority; the console never implements its own sign-in.
 */
export function SignInGate({ loginUrl }: { loginUrl: string | null }) {
  const destination = platformLoginUrl(loginUrl);
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <div className="mb-4 flex items-center gap-2">
          <LogoMark className="h-7 w-7" />
          <div className="leading-none">
            <p className="text-sm font-semibold">Spine</p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Platform Console
            </p>
          </div>
        </div>
        <Panel title="Sign in required" description="This console reads your One Access session.">
          {destination ? (
            <a
              href={destination}
              className="inline-flex h-9 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Continue with One Access
            </a>
          ) : (
            <p className="text-sm leading-6 text-muted-foreground">
              Sign-in is not configured for this deployment. Set{" "}
              <code className="font-mono text-xs">ONE_ACCESS_LOGIN_URL</code> to the One Auth entry
              point.
            </p>
          )}
        </Panel>
      </div>
    </main>
  );
}
