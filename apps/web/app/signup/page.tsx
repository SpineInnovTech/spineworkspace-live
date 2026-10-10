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
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { pickReturnFromSearchParams } from "@spineworkspace/contracts";
import { DescopeSignIn } from "@/components/auth/descope-flow";
import { AuthHeroShell } from "@/components/auth/auth-hero-shell";

function SignupContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const next = pickReturnFromSearchParams(searchParams) ?? "/workspace/my-work";
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;
  const entryDomain = searchParams.get("entry_domain");
  const signInParams = new URLSearchParams({ next });
  if (entryDomain && /^[a-z0-9-]{1,64}$/.test(entryDomain)) {
    signInParams.set("entry_domain", entryDomain);
  }

  useEffect(() => {
    if (!projectId && process.env.NODE_ENV !== "production") {
      router.replace(next.startsWith("/") ? next : "/workspace/my-work");
    }
  }, [projectId, next, router]);

  if (!projectId) {
    return (
      <AuthHeroShell caption="Spine Workspace identity service">
        <p role="alert" className="text-sm text-muted-foreground">
          Sign-in is temporarily unavailable. Please try again later.
        </p>
      </AuthHeroShell>
    );
  }

  return (
    <AuthHeroShell caption="Create your account and provision your workspace.">

      <div className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">Create your workspace account</h2>
          <p className="text-xs text-muted-foreground">
            Sign in to enter your authorized workspace. Connections and discovery continue after entry.
          </p>
        </div>

        <Card className="p-5 space-y-4 border-border">
          <DescopeSignIn next={next} />
        </Card>

        <div className="text-center text-xs text-muted-foreground space-y-2">
          <p>
            Already have an account?{" "}
            <Link href={`/login?${signInParams.toString()}`} className="text-primary hover:underline">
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
