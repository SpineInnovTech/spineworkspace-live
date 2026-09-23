"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Descope } from "@descope/nextjs-sdk";
import { useSession, getSessionToken } from "@descope/nextjs-sdk/client";
import { AlertCircle, Loader2 } from "lucide-react";

interface DescopeSignInProps {
  /** Same-origin path to continue to after the platform session is set. */
  next?: string;
  /** Descope flow id — `sign-up-or-in` covers both login and signup. */
  flowId?: string;
}

/**
 * Embedded Descope flow — the single sign-in surface. On success the session
 * JWT is exchanged server-side at /api/auth/session, which validates it
 * against the Gateway and sets the httpOnly `iw_session` cookie. The browser
 * never supplies tenant/user/role — those are resolved by the Gateway.
 */
export function DescopeSignIn({ next, flowId = "sign-up-or-in" }: DescopeSignInProps) {
  const router = useRouter();
  const { isAuthenticated, sessionToken } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);

  const completeSession = useCallback(
    async (token: string) => {
      setCompleting(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ credential: token, returnTo: next }),
        });
        const data = (await res.json().catch(() => null)) as { returnTo?: string } | null;
        if (!res.ok) {
          setError("Your identity was verified but the workspace session could not be established.");
          setCompleting(false);
          return;
        }
        router.replace(data?.returnTo || next || "/workspace");
      } catch {
        setError("Could not reach the workspace session service.");
        setCompleting(false);
      }
    },
    [next, router]
  );

  // Already-authenticated visitors are sent straight through.
  useEffect(() => {
    if (isAuthenticated && sessionToken && !completing) {
      void completeSession(sessionToken);
    }
  }, [isAuthenticated, sessionToken, completing, completeSession]);

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-500">{error}</p>
        </div>
      )}
      {completing ? (
        <div className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Establishing workspace session…</span>
        </div>
      ) : (
        <Descope
          flowId={flowId}
          onSuccess={(e) => {
            const detail = (e as CustomEvent<{ sessionJwt?: string }>).detail;
            const token = detail?.sessionJwt || getSessionToken() || "";
            if (!token) {
              setError("Sign-in completed without a session token.");
              return;
            }
            void completeSession(token);
          }}
          onError={() => setError("Sign-in was interrupted. Please try again.")}
        />
      )}
    </div>
  );
}
