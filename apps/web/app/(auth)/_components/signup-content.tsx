"use client";

/**
 * Signup page — Descope is the sole identity authority.
 *
 * Marketing returns retain their authorized projection hint; no onboarding
 * wizard or unconfigured-identity preview can bypass the session gate.
 */

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { crossAuthLink, resolveMarketingAuthEntry } from "@/lib/auth/marketing-entry";
import { DescopeSignIn } from "@/app/(auth)/_components/descope-flow";
import { AuthHeroShell } from "@/app/(auth)/_components/auth-hero-shell";

function SignupContent({ hostname }: { hostname: string }) {
  const searchParams = useSearchParams();
  const entry = resolveMarketingAuthEntry(searchParams, hostname);
  const next = entry.next;
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;

  if (!projectId) {
    return (
      <AuthHeroShell caption="Your workspace account is protected by One Auth.">
        <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-5">
          <h2 className="font-semibold text-foreground">Sign-up is temporarily unavailable</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            The identity provider is not configured for this environment. No session has been created.
          </p>
        </div>
      </AuthHeroShell>
    );
  }

  return (
    <AuthHeroShell caption="Create an account to enter your authorized workspace.">

      <div className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">Create your workspace account</h2>
          <p className="text-xs text-muted-foreground">
            Sign in or sign up through an enabled identity provider. Connected apps can be discovered after entry.
          </p>
        </div>

        <Card className="p-5 space-y-4 border-border">
          <DescopeSignIn next={next} />
        </Card>

        <div className="text-center text-xs text-muted-foreground space-y-2">
          <p>
            Already have an account?{" "}
            <Link href={crossAuthLink("login", entry)} className="text-primary hover:underline">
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

export default function SignupPage({ hostname }: { hostname: string }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        </div>
      }
    >
      <SignupContent hostname={hostname} />
    </Suspense>
  );
}
