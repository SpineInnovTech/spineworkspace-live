"use client";

/**
 * Signup page — Neon Auth is the identity authority.
 *
 * Marketing returns retain their authorized projection hint; no onboarding
 * wizard or unconfigured-identity preview can bypass the session gate.
 */

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { crossAuthLink, resolveMarketingAuthEntry } from "@/lib/auth/marketing-entry";
import { NeonAuthSignIn, type SignupStage } from "@/components/auth/neon-auth-view";
import { AuthHeroShell } from "@/components/auth/auth-hero-shell";

function SignupContent() {
  const searchParams = useSearchParams();
  const entry = resolveMarketingAuthEntry(searchParams);
  const next = entry.next;
  const [stage, setStage] = useState<SignupStage>("details");

  return (
    <AuthHeroShell caption={stage === "verify" ? "One more step" : stage === "workspace" ? "You're signed in" : "A fresh start for your work"}>

      <div className="space-y-7">
        <div className="space-y-3">
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-foreground sm:text-3xl">{stage === "verify" ? "Check your email" : stage === "workspace" ? "Let's open your workspace" : "Create your account"}</h1>
          <p className="text-sm leading-6 text-muted-foreground">
            {stage === "verify" ? "Verify your email to continue to workspace setup." : stage === "workspace" ? "Your account is ready. We'll help you connect your tools next." : "Start with your email. We'll guide you through connecting your tools next."}
          </p>
        </div>

        <div className="space-y-4">
          <NeonAuthSignIn next={next} mode="sign-up" onStageChange={setStage} />
        </div>

        <div className="border-t pt-6 text-center text-sm text-muted-foreground space-y-2">
          <p>
            Already have an account?{" "}
            <Link href={crossAuthLink("login", entry)} className="inline-flex min-h-11 items-center font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
          <p className="lg:hidden">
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
