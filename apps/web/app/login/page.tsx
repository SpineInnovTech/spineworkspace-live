"use client";

/**
 * Login page — Descope is the sole identity authority.
 *
 * Every subdomain (sales, finance, account-success, etc.) uses this same
 * login page. The entry domain context is preserved via the ?entry_domain=
 * and ?next= parameters.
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
import { ArrowRight, Loader2, FlaskConical } from "lucide-react";
import Link from "next/link";
import { DescopeSignIn } from "@/components/auth/descope-flow";

/* ─── Domain label map ──────────────────────────────────────────── */

const DOMAIN_LABELS: Record<string, string> = {
  founder: "Founder",
  founderops: "Founder Ops",
  sales: "Sales",
  cs: "Customer Success",
  marketing: "Marketing",
  content: "Content",
  finance: "Finance",
  revops: "Revenue Operations",
  operations: "Operations",
  ops: "Operations",
  businessops: "Business Operations",
  product: "Product",
  engineering: "Engineering",
  productengineering: "Product & Engineering",
  "account-success": "Account Success",
  "technical-account-success": "Technical Account Success",
  "business-intelligence": "Business Intelligence",
  campaigns: "Campaigns",
  "knowledge-management": "Knowledge Management",
  support: "Support",
  service: "Service & Support",
  personal: "Personal",
  humanresources: "People / HR",
  legal: "Legal",
  "book-of-records": "Book of Records",
};

/* ─── Demo Login Button (dev only) ──────────────────────────────── */

function DemoLoginButton({
  entryDomain,
  resolvedNext,
}: {
  entryDomain: string | null;
  resolvedNext?: string;
}) {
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
      const data = (await res.json()) as {
        authenticated?: boolean;
        returnTo?: string;
      };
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
    <div className="space-y-2">
      <p className="text-xs text-warning font-medium">Development mode</p>
      <button
        onClick={handleDemoLogin}
        disabled={loading}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-warning/50 bg-warning/10 text-sm font-medium text-warning hover:bg-warning/20 transition disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <FlaskConical className="w-3.5 h-3.5" />
        )}
        Demo Login{entryDomain ? ` (${entryDomain})` : ""}
      </button>
      <p className="text-[10px] text-muted-foreground">
        Gateway validates on every request — this only sets a local session
        cookie
      </p>
    </div>
  );
}

/* ─── Login content ─────────────────────────────────────────────── */

function LoginContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const next =
    searchParams.get("next") || searchParams.get("returnTo") || undefined;
  const entryDomain = searchParams.get("entry_domain");

  const resolvedNext =
    next ??
    (entryDomain ? `/workspace/work/${entryDomain}/dashboard` : undefined);
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;
  const domainLabel = entryDomain
    ? DOMAIN_LABELS[entryDomain] ?? entryDomain
    : null;

  // Preview mode: skip Descope, go directly to onboarding
  useEffect(() => {
    if (!projectId) {
      const target = resolvedNext
        ? `/onboarding?next=${encodeURIComponent(resolvedNext)}`
        : "/onboarding";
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
      <div className="w-full max-w-sm space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <img
              src="/spineworkspace-logomark-woven.svg"
              alt="SpineWorkspace"
              className="w-7 h-7 rounded"
            />
            <span className="font-semibold text-foreground tracking-tight text-sm">
              SpineWorkspace
            </span>
          </Link>
          <h1 className="text-xl font-bold text-foreground">
            {domainLabel
              ? `Sign in to ${domainLabel}`
              : "Sign in to your workspace"}
          </h1>
          {domainLabel && (
            <p className="text-xs text-muted-foreground">
              Your workspace context will be{" "}
              {entryDomain === "personal"
                ? "your personal space"
                : `the ${domainLabel} domain`}
            </p>
          )}
        </div>

        {/* Descope widget */}
        <div className="rounded-lg border border-border bg-card p-5">
          <DescopeSignIn next={resolvedNext} />
        </div>

        {/* Demo login — dev harness only */}
        {process.env.NODE_ENV !== "production" &&
          process.env.NEXT_PUBLIC_DEMO_AUTH_ENABLED === "true" && (
            <div className="rounded-lg border border-dashed border-warning/50 p-4">
              <DemoLoginButton
                entryDomain={entryDomain}
                resolvedNext={resolvedNext}
              />
            </div>
          )}

        {/* Footer links */}
        <div className="text-xs text-muted-foreground space-y-1.5">
          <p>
            Don&apos;t have an account?{" "}
            <Link
              href={`/signup${resolvedNext ? `?next=${encodeURIComponent(resolvedNext)}` : ""}`}
              className="text-primary hover:underline"
            >
              Sign up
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

/* ─── Page export ───────────────────────────────────────────────── */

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
