"use client";

/**
 * Signup page — Neon Auth is the identity authority.
 *
 * Marketing returns retain their authorized projection hint; no onboarding
 * wizard or unconfigured-identity preview can bypass the session gate.
 */

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { crossAuthLink, resolveMarketingAuthEntry } from "@/lib/auth/marketing-entry";
import { NeonAuthSignIn } from "@/components/auth/neon-auth-view";
import { AuthHeroShell } from "@/components/auth/auth-hero-shell";

function SignupContent() {
  const searchParams = useSearchParams();
  const entry = resolveMarketingAuthEntry(searchParams);
  const next = entry.next;

  return (
    <AuthHeroShell caption="Create an account to open your workspace.">

      <div className="space-y-5">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-foreground">Create your workspace account</h1>
          <p className="text-xs text-muted-foreground">
            Use your preferred sign-in method to continue.
          </p>
        </div>

        <div className="space-y-4">
          <NeonAuthSignIn next={next} mode="sign-up" />
        </div>

        <div className="text-center text-xs text-muted-foreground space-y-2">
          <p>
            Already have an account?{" "}
            <Link href={crossAuthLink("login", entry)} className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
          <p>
            <Link href="https://spineworkspace.com/" className="text-primary hover:underline">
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
