"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { DescopeSignIn } from "@/components/auth/descope-flow";

/**
 * Canonical sign-up entry (Identity Plane). Account creation is
 * provider-agnostic: Descope — the sole identity authority — brokers
 * sign-up/sign-in (including enterprise SSO via federated IdPs) and the
 * Gateway resolves tenant + principal from the verified credential.
 * The browser never supplies tenant identity.
 */
function SignupContent() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/onboarding";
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
          <p className="text-muted-foreground">Create your workspace account</p>
        </div>

        <Card className="p-6 space-y-4">
          {projectId ? (
            <DescopeSignIn next={next} />
          ) : (
            <div className="flex items-start gap-3 text-muted-foreground">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <p className="text-sm">
                Identity is not configured for this environment. Set
                NEXT_PUBLIC_DESCOPE_PROJECT_ID to enable sign-up.
              </p>
            </div>
          )}
          <p className="text-xs text-muted-foreground text-center">
            Your identity authority provisions the account and returns you to workspace setup.
          </p>
        </Card>

        <div className="text-center text-sm text-muted-foreground space-y-2">
          <p>
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline">
              Sign in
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

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        </div>
      }
    >
      <SignupContent />
    </Suspense>
  );
}
