"use client";

import { SignIn, SignUp } from "@clerk/nextjs";
import { Logo } from "@/components/common/brand/logo";

export type ClerkAuthEntryMode = "sign-in" | "sign-up";

/**
 * Identity is owned by Clerk. Connector OAuth remains owned by the Integration
 * Manager/Nango after a verified Clerk session has been established.
 *
 * NOTE: This entry point is deprecated in favor of DescopeAuthEntry.
 * Kept for backward compatibility if Clerk integration is ever needed.
 */
export default function ClerkAuthEntry({ mode }: { mode: ClerkAuthEntryMode }) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  if (!publishableKey) {
    return (
      <main className="min-h-screen bg-background px-6 py-10 font-iw-sans">
        <section className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col justify-center">
          <Logo width={132} />
          <div className="mt-12 rounded-2xl border border-border bg-card p-8 shadow-sm">
            <p className="text-sm font-medium text-primary">Identity configuration required</p>
            <h1 className="mt-2 text-3xl font-semibold text-foreground">Clerk is not configured</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Set <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> and <code>CLERK_SECRET_KEY</code>{" "}
              to enable secure {mode === "sign-up" ? "workspace creation" : "sign-in"}.
            </p>
          </div>
        </section>
      </main>
    );
  }

  const afterAuth = mode === "sign-up" ? "/onboarding" : "/onboarding";
  return (
    <main className="min-h-screen bg-background px-6 py-10 font-iw-sans">
      <section className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col justify-center">
        <Logo width={132} />
        <div className="mt-10 flex justify-center">
          {mode === "sign-up" ? (
            <SignUp fallbackRedirectUrl={afterAuth} />
          ) : (
            <SignIn fallbackRedirectUrl={afterAuth} />
          )}
        </div>
      </section>
    </main>
  );
}
