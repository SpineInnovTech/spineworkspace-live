"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuthHeroShell } from "@/components/auth/auth-hero-shell";
import { NeonAuthRecovery } from "@/components/auth/neon-auth-view";
import { crossAuthLink, resolveMarketingAuthEntry } from "@/lib/auth/marketing-entry";

function ForgotPasswordContent() {
  const entry = resolveMarketingAuthEntry(useSearchParams());
  return (
    <AuthHeroShell caption="Recover access to your workspace.">
      <div className="space-y-5">
        <NeonAuthRecovery mode="forgot-password" next={entry.next} />
        <p className="text-xs text-muted-foreground">
          Remember your password?{" "}
          <Link href={crossAuthLink("login", entry)} className="text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </AuthHeroShell>
  );
}

export default function ForgotPasswordPage() {
  return <Suspense fallback={null}><ForgotPasswordContent /></Suspense>;
}
