/**
 * Signup page — Neon Auth is the identity authority.
 *
 * Marketing returns retain their authorized projection hint; no onboarding
 * wizard or unconfigured-identity preview can bypass the session gate.
 *
 * This is a server component on purpose: the bounded Console return
 * (`console_next`) is validated against the private `PLATFORM_CONSOLE_URL`
 * here, where the env var actually exists, and handed to the client as a
 * plain prop.
 */

import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { consoleLoginDestination } from "@/lib/auth/platform-handoff";
import { SignupContent } from "./signup-content";

export default async function SignupPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const consoleNext = typeof params.console_next === "string" ? params.console_next : null;
  // A Console reader who chose Create Account arrives with their bounded
  // readiness return. When sign-up completes, hand them back to Console
  // sign-in with that return intact instead of stranding them in the
  // Workbench. An invalid or unconfigured return simply falls back to the
  // normal Workbench flow.
  const consoleHref = consoleLoginDestination(
    consoleNext,
    process.env.PLATFORM_CONSOLE_URL,
    process.env.NODE_ENV === "production"
  );

  return (
    <Suspense
      fallback={
        <div role="status" aria-live="polite" className="flex min-h-svh items-center justify-center gap-3 bg-background text-muted-foreground">
          <Loader2 aria-hidden="true" className="size-5 animate-spin text-primary motion-reduce:animate-none" />
          <span className="text-sm">Loading sign-up…</span>
        </div>
      }
    >
      <SignupContent consoleHref={consoleHref} />
    </Suspense>
  );
}
