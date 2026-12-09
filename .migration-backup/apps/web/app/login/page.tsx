"use client";

/**
 * Login page — Neon Auth is the identity authority.
 *
 * Every subdomain (sales, finance, account-success, etc.) uses this same
 * login page. The entry domain context is preserved via the ?entry_domain=
 * and ?next= parameters.
 *
 * Flow:
 *   Neon Auth configured -> verified credential -> /api/auth/session -> Workspace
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
import { NeonAuthSignIn } from "@/components/auth/neon-auth-view";
import { AuthHeroShell, productHomeHref } from "@/components/auth/auth-hero-shell";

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
  const authError = searchParams.get("auth_error");
  const domainLabel = entryDomain
    ? DOMAIN_LABELS[entryDomain] ?? entryDomain
    : null;

  return (
    <AuthHeroShell
      variant="login"
      caption={
        domainLabel
          ? `Sign in to continue to ${domainLabel}.`
          : "Welcome back"
      }
    >
      <div className="space-y-7">
        <div className="space-y-3"><h1 className="text-[28px] font-semibold leading-tight tracking-tight text-foreground sm:text-3xl">Sign in to your workspace</h1>
        <p className="text-sm leading-6 text-muted-foreground">Pick up where you left off with your work and connected tools.</p></div>
        {authError ? (
          <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
            Social sign-in could not be completed. Try again or sign in with your email.
          </p>
        ) : null}
        <NeonAuthSignIn next={resolvedNext} mode="sign-in" />
        <div className="border-t pt-6 text-center text-sm text-muted-foreground space-y-1.5">
          <p>
            Don&apos;t have an account?{" "}
            <Link
              href={crossAuthLink("signup", entry)}
              className="inline-flex min-h-11 items-center font-medium text-primary hover:underline"
            >
              Sign up
            </Link>
          </p>
          <p className="lg:hidden">
            <a href={productHomeHref} className="text-primary hover:underline">
              Back to home
            </a>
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
        <div role="status" aria-live="polite" className="flex min-h-svh items-center justify-center gap-3 bg-background text-muted-foreground">
          <Loader2 aria-hidden="true" className="size-5 animate-spin text-primary motion-reduce:animate-none" />
          <span className="text-sm">Loading sign-in…</span>
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
