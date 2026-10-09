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
import { pickReturnFromSearchParams } from "@spineworkspace/contracts";
import { DescopeSignIn } from "@/components/auth/descope-flow";
import { AuthHeroShell } from "@/components/auth/auth-hero-shell";

function SignupContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const next = pickReturnFromSearchParams(searchParams) ?? "/onboarding";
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
    <AuthHeroShell
      eyebrow="The business-context workspace"
      headline={
        <>
          Bring people, AI, and business context into the{" "}
          <span className="text-primary">same workspace.</span>
        </>
      }
      subcopy="Connect the tools you already use, so humans and AI can understand what matters, coordinate work, and move business goals forward."
    >
      <div className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">Create your workspace account</h2>
          <p className="text-xs text-muted-foreground">
            Your identity authority provisions the account and returns you to workspace setup.
          </p>
        </div>

        <Card className="p-5 space-y-4 border-border">
          <DescopeSignIn next={next} />
        </Card>

        <div className="text-center text-xs text-muted-foreground space-y-2">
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
    </AuthHeroShell>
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
