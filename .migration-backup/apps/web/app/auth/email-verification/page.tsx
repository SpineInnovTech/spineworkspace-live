"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthHeroShell } from "@/components/auth/auth-hero-shell";
import { NeonAuthVerifyEmail } from "@/components/auth/neon-auth-view";
import { crossAuthLink, resolveMarketingAuthEntry } from "@/lib/auth/marketing-entry";

function VerificationContent() {
  const params = useSearchParams();
  const entry = resolveMarketingAuthEntry(params);
  return (
    <AuthHeroShell caption="Verify your email to open your workspace.">
      <div className="space-y-5">
        <h1 className="text-xl font-semibold text-foreground">Verify your email</h1>
        <NeonAuthVerifyEmail email={params.get("email") || ""} next={entry.next} />
        <p className="text-xs text-muted-foreground">
          Already verified?{" "}
          <Link href={crossAuthLink("login", entry)} className="text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </AuthHeroShell>
  );
}

export default function EmailVerificationPage() {
  return <Suspense fallback={null}><VerificationContent /></Suspense>;
}
