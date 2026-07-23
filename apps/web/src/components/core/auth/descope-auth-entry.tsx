"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Loader2, Plug, Shield } from "lucide-react";
import { useNavigate } from "react-router";
import { Logo } from "@/components/common/brand/logo";
import { useAuth } from "./auth-provider";
import { ensureDirectOnboardingIntent, getOnboardingIntent } from "@/lib/onboarding-intent";

export type AuthEntryMode = "sign-in" | "sign-up";

/**
 * The only public account entry point. Descope owns identity creation and
 * session lifecycle; the application owns what happens after a session exists.
 */
export default function DescopeAuthEntry({ mode }: { mode: AuthEntryMode }) {
  const navigate = useNavigate();
  const { signInWithGoogle, signInWithGitHub } = useAuth();
  const [startingProvider, setStartingProvider] = useState<"google" | "github" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connectorName, setConnectorName] = useState<string | null>(null);
  const isSignup = mode === "sign-up";

  useEffect(() => {
    if (isSignup) ensureDirectOnboardingIntent();
    const intent = getOnboardingIntent();
    setConnectorName(intent?.source === "marketplace" ? intent.connector.name : null);
  }, [isSignup]);

  const continueWith = async (provider: "google" | "github") => {
    setError(null);
    setStartingProvider(provider);
    try {
      if (provider === "google") await signInWithGoogle();
      else await signInWithGitHub();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to start secure sign-in.");
      setStartingProvider(null);
    }
  };

  return (
    <main className="min-h-screen bg-background px-6 py-10 font-iw-sans">
      <section className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col justify-center">
        <Logo width={132} />
        <div className="mt-12 rounded-2xl border border-border bg-card p-8 shadow-sm">
          {connectorName && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
              <Plug className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <p className="text-sm text-foreground">
                Create your workspace first. <strong>{connectorName}</strong> will be ready to
                connect when onboarding is complete.
              </p>
            </div>
          )}
          <p className="text-sm font-medium text-primary">Secure account access</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            {isSignup ? "Create your workspace" : "Welcome back"}
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {isSignup
              ? "Use your work identity to create an IntegrateWise account. You will then set up your Workbench."
              : "Use the same work identity you used when creating your IntegrateWise workspace."}
          </p>

          <div className="mt-8 space-y-3">
            <button
              type="button"
              onClick={() => continueWith("google")}
              disabled={startingProvider !== null}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-primary font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {startingProvider === "google" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Continue with Google"
              )}
              {startingProvider !== "google" && <ArrowRight className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => continueWith("github")}
              disabled={startingProvider !== null}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-border bg-background font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
            >
              {startingProvider === "github" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Continue with GitHub"
              )}
              {startingProvider !== "github" && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>

          {error && (
            <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="mt-8 flex gap-3 rounded-xl bg-muted/40 p-3 text-xs leading-5 text-muted-foreground">
            <Shield className="h-4 w-4 shrink-0 text-primary" />
            Descope handles sign-in and session security. IntegrateWise receives only the verified
            session token it needs to establish your workspace.
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {isSignup ? "Already have an account?" : "Need a new workspace?"}{" "}
            <button
              type="button"
              onClick={() => navigate(isSignup ? "/sign-in" : "/sign-up")}
              className="font-semibold text-primary hover:underline"
            >
              {isSignup ? "Sign in" : "Create one"}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
