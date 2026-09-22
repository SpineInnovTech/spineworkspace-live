"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { extractAuthFromCallback, storeSession } from "@/lib/integratewise";

/**
 * Identity Plane callback — the single return surface every identity authority
 * (OAuth broker, SSO, install intent) lands on. It persists the resolved
 * session and continues to `next` (default: /workspace) so the frontend stays
 * decoupled from any one provider's callback mechanics.
 */
function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const session = extractAuthFromCallback(window.location.href);
    if (!session) {
      setError("The sign-in callback did not carry a usable session.");
      return;
    }
    storeSession(session);
    const next = searchParams.get("next") || searchParams.get("returnTo");
    router.replace(next && next.startsWith("/") ? next : "/workspace");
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
