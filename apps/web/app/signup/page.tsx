"use client";

/**
 * Signup page — Descope is the sole identity authority.
 *
 * In preview mode (no Descope), redirects to onboarding so the full
 * flow Landing → Onboarding → Workspace works end-to-end.
 */

import { Suspense, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { DescopeSignIn } from "@/components/auth/descope-flow";

function SignupContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const next = searchParams.get("next") || "/onboarding";
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;

  useEffect(() => {
    if (!projectId) {
      router.replace(next.startsWith("/") ? next : "/onboarding");
    }
  }, [projectId, next, router]);

  if (!projectId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          <span className="text-sm">Redirecting to workspace setup…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-block">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
              <span className="text-xl font-bold text-primary-foreground">S</span>
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">SpineWorkspace</h1>
          <p className="text-sm text-muted-foreground">Create your workspace account</p>
        </div>

        <Card className="p-6 space-y-4">
          <DescopeSignIn next={next} />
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
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        </div>
      }
    >
      <SignupContent />
    </Suspense>
  );
}
