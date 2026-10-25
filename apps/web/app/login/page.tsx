"use client";

/**
 * Login page — Descope is the sole identity authority.
 *
 * Every subdomain (sales, finance, account-success, etc.) uses this same
 * login page. The entry domain context is preserved via the ?entry_domain=
 * and ?next= parameters.
 *
 * Flow:
 *   Descope configured -> verified credential -> /api/auth/session -> Workspace
 *   Identity unavailable -> explain the configuration error; never bypass auth
 *
 * The browser never supplies tenant identity. Tenant/workspace/role are
 * resolved server-side from the verified credential.
 */

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { crossAuthLink, resolveMarketingAuthEntry } from "@/lib/auth/marketing-entry";
import { DescopeSignIn } from "@/components/auth/descope-flow";
import { AuthHeroShell } from "@/components/auth/auth-hero-shell";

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

/* ─── Login content ─────────────────────────────────────────────── */

function LoginContent() {
  const searchParams = useSearchParams();
  const entry = resolveMarketingAuthEntry(searchParams);
  const entryDomain = entry.entryDomain;
  const resolvedNext = entry.next;
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;
  const domainLabel = entryDomain
    ? DOMAIN_LABELS[entryDomain] ?? entryDomain
    : null;

  if (!projectId) {
    return (
      <AuthHeroShell caption="One Auth is required to enter SpineWorkspace.">
        <div className="space-y-5">
          <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-5">
            <h2 className="font-semibold text-foreground">Sign-in is temporarily unavailable</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              The identity provider is not configured for this environment. No workspace session has been created.
            </p>
          </div>
          <div className="text-xs text-muted-foreground space-y-1.5">
            <p>
              Don&apos;t have an account?{" "}
              <Link
                href={crossAuthLink("signup", entry)}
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
      </AuthHeroShell>
    );
  }

  return (
    <AuthHeroShell
      caption={
        domainLabel
          ? `Sign in to continue to ${domainLabel} — your workspace context will be ${
              entryDomain === "personal"
                ? "your personal space"
                : `the ${domainLabel} domain`
            }.`
          : "Sign in to continue to your workspace."
      }
    >
      <div className="space-y-5">
        <h2 className="text-lg font-semibold text-foreground">
          Sign in to your workspace
        </h2>

        {/* Descope widget */}
        <div className="rounded-lg border border-border bg-card p-4">
          <DescopeSignIn next={resolvedNext} />
        </div>

        {/* Footer links */}
        <div className="text-xs text-muted-foreground space-y-1.5">
          <p>
            Don&apos;t have an account?{" "}
            <Link
              href={crossAuthLink("signup", entry)}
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
    </AuthHeroShell>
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
