"use client";

import { withSessionMutation } from "@/lib/auth/session-mutation";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { pickReturnFromSearchParams } from "@spineworkspace/contracts";
import { extractSessionToken } from "@/lib/spineworkspace";
import { safeReturnTo } from "@/lib/auth/post-auth-destination";

/**
 * Identity Plane callback — the single return surface identity flows land on.
 * The credential (fragment `#token=` from the brokered OAuth path, or a
 * `?token=`/`?code=` parameter) is exchanged server-side at /api/auth/session,
 * which validates it against the Gateway and sets the httpOnly session
 * cookie. Tenant/user/role are resolved by the Gateway — never taken from
 * the callback URL.
 */
function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const authError = searchParams.get("auth_error");
    if (authError) {
      setError(`Sign-in failed (${authError.replace(/_/g, " ")}).`);
      return;
    }

    const token = extractSessionToken(window.location.href);
    if (!token) {
      setError("The sign-in callback did not carry a usable session credential.");
      return;
    }

    const next = pickReturnFromSearchParams(searchParams);
    withSessionMutation(() => fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        credential: token,
        returnTo: safeReturnTo(next),
      }),
    }))
      .then(async (res) => {
        const data = (await res.json().catch(() => null)) as { returnTo?: string } | null;
        if (!res.ok) {
          setError("Your credential was rejected by the workspace. Please sign in again.");
          return;
        }
        router.replace(data?.returnTo || "/workspace");
      })
      .catch(() => setError("Could not reach the workspace session service."));
  }, [router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-6 text-center space-y-3">
        {error ? (
          <>
            <AlertCircle className="w-5 h-5 text-destructive mx-auto" />
            <p className="text-sm text-destructive">{error}</p>
            <Link href="/login" className="text-sm text-primary hover:underline">
              Return to sign in
            </Link>
          </>
        ) : (
          <>
            <Loader2 className="w-5 h-5 animate-spin mx-auto text-primary" />
            <p className="text-sm text-muted-foreground">Completing sign in…</p>
          </>
        )}
      </Card>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center p-6">
          <Card className="w-full max-w-md p-6 text-center">
            <Loader2 className="w-5 h-5 animate-spin mx-auto text-primary" />
          </Card>
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
