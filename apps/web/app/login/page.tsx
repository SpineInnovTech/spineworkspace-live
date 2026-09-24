"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { DescopeSignIn } from "@/components/auth/descope-flow";

/**
 * Canonical sign-in entry (Identity Plane). Authentication is delegated to
 * Descope — the sole identity authority; enterprise IdPs (Okta, Entra,
 * Google Workspace, SAML/OIDC) federate behind it. On success the session
 * credential is exchanged server-side at /api/auth/session, and the Gateway
 * resolves principal + tenant. The browser never supplies tenant identity.
 */
function LoginContent() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || searchParams.get("returnTo") || undefined;
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/60 rounded-lg flex items-center justify-center">
              <span className="text-xl font-bold text-primary-foreground">iW</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold">SpineWorkspace</h1>
          <p className="text-muted-foreground">Sign in to your workspace</p>
        </div>

        <Card className="p-6">
          {projectId ? (
            <DescopeSignIn next={next} />
          ) : (
            <div className="flex items-start gap-3 text-muted-foreground">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <p className="text-sm">
                Identity is not configured for this environment. Set
                NEXT_PUBLIC_DESCOPE_PROJECT_ID to enable sign-in.
              </p>
            </div>
          )}
        </Card>

        <div className="text-center text-sm text-muted-foreground space-y-2">
          <p>
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-primary hover:underline">
              Sign up
            </Link>
          </p>
          <p>
            <Link href="/" className="text-primary hover:underline">
              Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
