"use client";

/**
 * Login page — Neon Auth is the product identity issuer.
 *
 * Flow:
 *   email and password -> /api/auth/neon/sign-in -> iw_session -> Workspace
 */

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { crossAuthLink, resolveMarketingAuthEntry } from "@/lib/auth/marketing-entry";
import { NeonSignIn } from "@/components/auth/neon-sign-in";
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
  const domainLabel = entryDomain
    ? DOMAIN_LABELS[entryDomain] ?? entryDomain
    : null;

  return (
    <AuthHeroShell
      caption={
        domainLabel
          ? `Sign in to continue to ${domainLabel}.`
          : "Sign in to continue to your workspace."
      }
    >
      <div className="space-y-5">
        <h1 className="text-xl font-semibold text-foreground">
          Sign in to your workspace
        </h1>

        <div className="space-y-4">
          <NeonSignIn next={resolvedNext} />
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
            <Link href="https://spineworkspace.com/" className="text-primary hover:underline">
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
