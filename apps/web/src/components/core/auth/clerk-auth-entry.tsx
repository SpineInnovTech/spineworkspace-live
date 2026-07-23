"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SignIn, SignUp } from "@clerk/nextjs";
import { Logo } from "@/components/common/brand/logo";

export type ClerkAuthEntryMode = "sign-in" | "sign-up";

/**
 * Identity is owned by Clerk. Connector OAuth remains owned by the Integration
 * Manager/Nango after a verified Clerk session has been established.
 */
export default function ClerkAuthEntry({ mode }: { mode: ClerkAuthEntryMode }) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const router = useRouter();
  const [demoEmail, setDemoEmail] = useState("");
  const [demoPassword, setDemoPassword] = useState("");
  const [demoLoading, setDemoLoading] = useState(false);

  const handleDemoLogin = async () => {
    // Demo mode: Skip Clerk and go straight to onboarding
    if (demoEmail.trim().toLowerCase() === "demo" && demoPassword === "demo") {
      setDemoLoading(true);
      // Simulate auth delay
      setTimeout(() => {
        router.push("/onboarding");
      }, 500);
    }
  };

  if (!publishableKey || publishableKey.length < 20) {
    // Demo mode UI - no valid Clerk key
    return (
      <main className="min-h-screen bg-background px-6 py-10 font-iw-sans">
        <section className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col justify-center">
          <Logo width={132} />
          <div className="mt-12 rounded-2xl border border-border bg-card p-8 shadow-sm space-y-6">
            <div>
              <p className="text-sm font-medium text-primary">Demo Mode</p>
              <h1 className="mt-2 text-3xl font-semibold text-foreground">
                {mode === "sign-up" ? "Create Demo Workspace" : "Demo Sign In"}
              </h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Use credentials <code className="bg-muted px-2 py-1 rounded">demo</code> / <code className="bg-muted px-2 py-1 rounded">demo</code> to test the onboarding and workbench flow.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">Email</label>
                <input
                  type="text"
                  value={demoEmail}
                  onChange={(e) => setDemoEmail(e.target.value)}
                  placeholder="demo"
                  className="mt-2 w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                  disabled={demoLoading}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                      handleDemoLogin();
                    }
                  }}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Password</label>
                <input
                  type="password"
                  value={demoPassword}
                  onChange={(e) => setDemoPassword(e.target.value)}
                  placeholder="demo"
                  className="mt-2 w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                  disabled={demoLoading}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                      handleDemoLogin();
                    }
                  }}
                />
              </div>

              <button
                onClick={handleDemoLogin}
                disabled={demoLoading || demoEmail !== "demo" || demoPassword !== "demo"}
                className="w-full mt-6 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
              >
                {demoLoading ? "Signing in..." : "Sign In to Demo"}
              </button>
            </div>

            <div className="pt-6 border-t border-border">
              <p className="text-xs text-muted-foreground">
                This is demo mode for UI testing. Interactions are visualized but not persisted to the backend.
              </p>
            </div>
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
          {mode === "sign-up" ? <SignUp fallbackRedirectUrl={afterAuth} /> : <SignIn fallbackRedirectUrl={afterAuth} />}
        </div>
      </section>
    </main>
  );
}
