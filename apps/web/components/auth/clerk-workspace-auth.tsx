"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { OrganizationList, SignIn, SignUp, useAuth } from "@clerk/nextjs";
import { AlertCircle, Loader2 } from "lucide-react";

interface ClerkWorkspaceAuthProps {
  /** Same-origin path to continue to after the platform session is set. */
  next?: string;
  mode: "sign-in" | "sign-up";
}

/**
 * Clerk sign-in or sign-up. On success the session token is exchanged at
 * /api/auth/session, which sets the httpOnly `iw_session` cookie. The browser
 * never supplies tenant, user, or role.
 */
export function ClerkWorkspaceAuth({ next, mode }: ClerkWorkspaceAuthProps) {
  const router = useRouter();
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);
  const [needsOrganization, setNeedsOrganization] = useState(false);
  const [retryable, setRetryable] = useState(false);
  const attempted = useRef<string | null>(null);
  const inFlight = useRef(false);

  const completeSession = useCallback(
    async (token: string) => {
      if (inFlight.current) return;
      inFlight.current = true;
      attempted.current = token;
      setRetryable(false);
      setCompleting(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ credential: token, returnTo: next }),
        });
        const data = (await res.json().catch(() => null)) as {
          returnTo?: string;
          error?: string;
        } | null;
        if (!res.ok) {
          if (data?.error === "tenant_selection_required") {
            setNeedsOrganization(true);
            setCompleting(false);
            return;
          }
          setRetryable(res.status >= 500);
          setError(
            res.status === 401 || res.status === 403
              ? "This identity cannot access the requested workspace. Please sign in with an authorized account."
              : "We couldn't open your workspace. Retry to continue without signing in again."
          );
          setCompleting(false);
          return;
        }
        router.replace(data?.returnTo || next || "/workspace");
      } catch {
        setRetryable(true);
        setError("Could not reach the workspace session service.");
        setCompleting(false);
      } finally {
        inFlight.current = false;
      }
    },
    [next, router]
  );

  useEffect(() => {
    if (!isLoaded || !isSignedIn || needsOrganization || completing) return;
    void (async () => {
      const token = await getToken();
      if (!token || attempted.current === token) return;
      await completeSession(token);
    })();
  }, [isLoaded, isSignedIn, needsOrganization, completing, getToken, completeSession]);

  async function continueWithOrganization() {
    const token = await getToken();
    if (!token) {
      setError("Choose an organization, then continue.");
      return;
    }
    attempted.current = null;
    setNeedsOrganization(false);
    await completeSession(token);
  }

  if (!isLoaded) {
    return (
      <div role="status" className="flex min-h-32 items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> Loading sign-in…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-500" />
          <p className="text-sm text-red-500">{error}</p>
        </div>
      ) : null}
      {error && retryable && !completing ? (
        <button
          type="button"
          className="text-sm font-medium text-primary underline"
          onClick={() => {
            const token = attempted.current;
            if (token) void completeSession(token);
          }}
        >
          Retry workspace entry
        </button>
      ) : null}
      {needsOrganization ? (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Choose your organization</h2>
          <OrganizationList hidePersonal afterSelectOrganizationUrl={next || "/workspace"} />
          <button
            type="button"
            className="min-h-12 w-full rounded-lg border px-4 py-3 text-left font-medium hover:bg-muted"
            onClick={() => void continueWithOrganization()}
          >
            Continue
          </button>
        </div>
      ) : completing ? (
        <div role="status" className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Establishing workspace session…</span>
        </div>
      ) : mode === "sign-up" ? (
        <SignUp routing="hash" signInUrl="/login" />
      ) : (
        <SignIn routing="hash" signUpUrl="/signup" />
      )}
    </div>
  );
}
