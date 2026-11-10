import Link from "next/link";
import { Banner, Panel } from "@spineworkspace/one-access-ui";
import { identityAuthorityState, platformSignInUrl, platformSignUpUrl } from "../lib/platform-entry";

interface PlatformHandoffSignInProps {
  title: string;
  subtitle?: string;
  /** Same-origin path or allowed app URL to return to after verification. */
  returnTo?: string | null;
  mode?: "sign-in" | "sign-up";
}

/**
 * Entry surface for sign-in and sign-up.
 *
 * The credential is verified by the platform's identity authority and the
 * session is set on the workspace host, so this portal forwards rather than
 * collecting a credential it cannot verify. When the identity authority is not
 * bound in this environment the surface says so instead of rendering a widget
 * that would fail on submit.
 */
export function PlatformHandoffSignIn({
  title,
  subtitle,
  returnTo,
  mode = "sign-in",
}: PlatformHandoffSignInProps) {
  const state = identityAuthorityState();
  const href = mode === "sign-up" ? platformSignUpUrl(returnTo) : platformSignInUrl(returnTo);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-10">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-foreground text-balance">{title}</h1>
        {subtitle ? <p className="text-sm text-muted-foreground text-pretty">{subtitle}</p> : null}
      </div>

      {state.configured ? (
        <Panel
          title="Continue to verified sign-in"
          description="Your credential is verified by the platform identity authority. This portal never sees or stores it."
        >
          <div className="flex flex-col gap-3">
            <a
              href={href}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {mode === "sign-up" ? "Create your account" : "Continue to sign in"}
            </a>
            <p className="text-xs leading-5 text-muted-foreground">
              You will return to the surface you started from once your session is established.
            </p>
          </div>
        </Panel>
      ) : (
        <Banner variant="warning" title="Sign-in is not configured in this environment">
          The identity authority is not bound here, so no credential can be verified. Sign-in stays
          unavailable until an operator binds it — this portal will not create a session without one.
        </Banner>
      )}

      {!state.configured ? (
        <Panel title="Required configuration" description="Bind one of these settings to enable sign-in.">
          <ul className="flex flex-col gap-1.5">
            {state.missing.map((key) => (
              <li key={key} className="font-mono text-xs text-muted-foreground">
                {key}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <p className="text-xs leading-5 text-muted-foreground">
        {mode === "sign-up" ? (
          <>
            Already have an account?{" "}
            <Link href={platformSignInUrl(returnTo)} className="text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>
          </>
        ) : (
          <>
            Need an account?{" "}
            <Link href={platformSignUpUrl(returnTo)} className="text-primary underline-offset-4 hover:underline">
              Create one
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
