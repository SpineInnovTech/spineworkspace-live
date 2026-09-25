"use client";

/**
 * Login page — Descope is the sole identity authority.
 *
 * Every subdomain (sales, finance, account-success, etc.) uses this same
 * login page. The entry domain context is preserved via the ?next= parameter.
 *
 * Flow:
 *   Descope configured → Descope widget → /api/auth/session → onboarding → workspace
 *   Descope NOT configured → preview mode → redirect to onboarding
 *
 * The browser never supplies tenant identity. Tenant/workspace/role are
 * resolved server-side from the verified credential.
 */

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { ArrowRight, Loader2, FlaskConical } from "lucide-react";
import Link from "next/link";
import { DescopeSignIn } from "@/components/auth/descope-flow";

/**
 * Demo Login Button — development only.
 * Calls /api/auth/demo-login to create a demo session.
 */
function DemoLoginButton({ entryDomain, resolvedNext }: { entryDomain: string | null; resolvedNext?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryDomain, returnTo: resolvedNext }),
      });
      const data = (await res.json()) as { authenticated?: boolean; returnTo?: string };
      if (data.authenticated) {
        router.replace(data.returnTo || "/workspace/home");
      }
    } catch (err) {
      console.error("Demo login failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-center space-y-2">
      <p className="text-xs text-amber-600 font-medium">Development Mode</p>
      <button
        onClick={handleDemoLogin}
        disabled={loading}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-500/50 bg-amber-500/10 text-sm font-medium text-amber-700 hover:bg-amber-500/20 transition disabled:opacity-50"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FlaskConical className="w-4 h-4" />}
        Demo Login{entryDomain ? ` (${entryDomain})` : ""}
      </button>
      <p className="text-[10px] text-muted-foreground">
        Gateway validates on every request — this only sets a local session cookie
      </p>
    </div>
  );
}

function LoginContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const next = searchParams.get("next") || searchParams.get("returnTo") || undefined;
  const entryDomain = searchParams.get("entry_domain");

  // If entry_domain is present, resolve it to the canonical workspace path.
  // This preserves domain intent through the Descope authentication flow.
  const resolvedNext = next ?? (entryDomain ? `/workspace/work/${entryDomain}/dashboard` : undefined);
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;

  // Preview mode: skip Descope, go directly to onboarding
  useEffect(() => {
    if (!projectId) {
      const target = resolvedNext ? `/onboarding?next=${encodeURIComponent(resolvedNext)}` : "/onboarding";
      router.replace(target);
    }
  }, [projectId, resolvedNext, router]);

  if (!projectId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          <span className="text-sm">Redirecting to workspace setup…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-block">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
              <span className="text-xl font-bold text-primary-foreground">S</span>
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">SpineWorkspace</h1>
          <p className="text-sm text-muted-foreground">Sign in to your workspace</p>
        </div>

        <Card className="p-6">
          <DescopeSignIn next={resolvedNext} />
        </Card>

        {/* Demo login — development harness only, not a product auth path */}
        {process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_DEMO_AUTH_ENABLED === "true" && (
          <Card className="p-4 border-dashed border-amber-500/50">
            <DemoLoginButton entryDomain={entryDomain} resolvedNext={resolvedNext} />
          </Card>
        )}

        <div className="text-center text-sm text-muted-foreground space-y-2">
          <p>
            Don&apos;t have an account?{" "}
            <Link
              href={`/signup${resolvedNext ? `?next=${encodeURIComponent(resolvedNext)}` : ""}`}
              className="text-primary hover:underline"
            >
              Sign up
              <ArrowRight className="w-3 h-3 inline ml-1" />
            </Link>
          </p>
          <p>
            <Link href="/" className="text-primary hover:underline">
              Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
