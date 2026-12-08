"use client";

/**
 * Client half of the signup page. Receives the server-computed Console
 * handoff target so the browser never has to read a private env var.
 */

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { crossAuthLink, resolveMarketingAuthEntry } from "@/lib/auth/marketing-entry";
import { NeonAuthSignIn, type SignupStage } from "@/components/auth/neon-auth-view";
import { AuthHeroShell, productHomeHref } from "@/components/auth/auth-hero-shell";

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

export function SignupContent({ consoleHref }: { consoleHref: string | null }) {
  const searchParams = useSearchParams();
  const entry = resolveMarketingAuthEntry(searchParams);
  const next = entry.next;
  const [stage, setStage] = useState<SignupStage>("details");
  const copy = STAGE_COPY[stage] ?? STAGE_COPY.details;

  return (
    <AuthHeroShell caption={copy.caption}>
      <div className="space-y-7">
        <div className="space-y-3">
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-foreground sm:text-3xl">{copy.title}</h1>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{copy.body}</p>
        </div>

        <div className="space-y-4">
          <NeonAuthSignIn next={next} consoleHref={consoleHref} mode="sign-up" onStageChange={setStage} />
        </div>

        <div className="border-t pt-6 text-center text-sm text-muted-foreground space-y-2">
          <p>
            Already have an account?{" "}
            <Link href={crossAuthLink("login", entry)} className="inline-flex min-h-11 items-center font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
          <p className="lg:hidden">
            <a href={productHomeHref} className="text-primary hover:underline">
              Back to home
            </a>
          </p>
        </div>
      </div>
    </AuthHeroShell>
  );
}
