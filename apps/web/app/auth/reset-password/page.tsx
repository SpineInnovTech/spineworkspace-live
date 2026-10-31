"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AuthHeroShell } from "@/components/auth/auth-hero-shell";
import { NeonAuthRecovery } from "@/components/auth/neon-auth-view";
import { resolveMarketingAuthEntry } from "@/lib/auth/marketing-entry";

function ResetPasswordContent() {
  const entry = resolveMarketingAuthEntry(useSearchParams());
  return (
    <AuthHeroShell caption="Choose a new password for your workspace account.">
      <NeonAuthRecovery mode="reset-password" next={entry.next} />
    </AuthHeroShell>
  );
}

export default function ResetPasswordPage() {
  return <Suspense fallback={null}><ResetPasswordContent /></Suspense>;
}
