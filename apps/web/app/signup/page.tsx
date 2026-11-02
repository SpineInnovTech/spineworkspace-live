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

const STAGE_COPY: Record<SignupStage, { caption: string; title: string; body: string }> = {
  details: {
    caption: "A fresh start for your work",
    title: "Create your account",
    body: "Start with your email. We'll guide you through connecting your tools next.",
  },
  verify: {
    caption: "One more step",
    title: "Check your email",
    body: "Verify your email to continue to workspace setup.",
  },
  workspace: {
    caption: "You're signed in",
    title: "Let's open your workspace",
    body: "Your account is ready. We'll help you connect your tools next.",
  },
};

function SignupContent() {
  const searchParams = useSearchParams();
  const entry = resolveMarketingAuthEntry(searchParams);
  const next = entry.next;
  const [stage, setStage] = useState<SignupStage>("details");
  const copy = STAGE_COPY[stage] ?? STAGE_COPY.details;

  return (
    <AuthHeroShell
      caption={copy.caption}
      step={stage === "workspace" ? "profile" : "account"}
      crumb={stage === "verify" ? "Verify email" : "Create account"}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-balance text-foreground">{copy.title}</h1>
          <p className="text-sm leading-6 text-muted-foreground text-pretty">{copy.body}</p>
        </div>

        <NeonAuthSignIn next={next} mode="sign-up" onStageChange={setStage} />

        <p className="border-t pt-4 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href={crossAuthLink("login", entry)} className="inline-flex min-h-11 items-center font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthHeroShell>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div role="status" aria-live="polite" className="flex min-h-svh items-center justify-center gap-3 bg-background text-muted-foreground">
          <Loader2 aria-hidden="true" className="size-5 animate-spin text-primary motion-reduce:animate-none" />
          <span className="text-sm">Loading sign-up…</span>
        </div>
      }
    >
      <SignupContent />
    </Suspense>
  );
}
