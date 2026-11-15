import { platformLoginUrl } from "@/lib/platform-login";
import { Button, LogoMark, Panel } from "@spineworkspace/design-system/primitives";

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
          <LogoMark size="sm" />
          <div className="leading-none">
            <p className="text-sm font-semibold leading-6 tracking-tight">SpineWorkspace</p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Platform
            </p>
          </div>
        </div>
        <Panel title="Sign in required" description="This console reads your One Access session.">
          {destination ? (
            <Button asChild>
              <a href={destination}>Continue with One Access</a>
            </Button>
          ) : (
            <p className="text-sm leading-6 text-muted-foreground">
              Sign-in is not configured for this deployment. Set{" "}
              <code className="font-mono text-sm leading-6">ONE_ACCESS_LOGIN_URL</code> to the One Auth entry
              point.
            </p>
          )}
        </Panel>
      </div>
    </main>
  );
}
