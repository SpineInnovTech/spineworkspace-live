import Link from "next/link";
import { consentReviewHandoff } from "@/lib/auth/consent-entry";
import { AuthHeroShell } from "@/components/auth/auth-hero-shell";
export const dynamic = "force-dynamic";
export default async function ConsentEntry({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams,
    next = typeof params.next === "string" ? params.next : null;
  return (
    <AuthHeroShell variant="login" caption="Review access">
      <section className="space-y-5">
        <h1 className="text-2xl font-semibold">Review your host consent</h1>
        <p>
          Continue to your account to inspect existing continuity consent and revoke access. Your
          current identity and organization are verified before records are shown.
        </p>
        <p className="text-sm text-muted-foreground">
          Opening this link does not grant access. New MCP OAuth consent stays with the original
          registered client request, where you review its exact permissions.
        </p>
        <Link
          className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-primary-foreground"
          href={consentReviewHandoff(next)}
        >
          Review access in the Platform Console
        </Link>
      </section>
    </AuthHeroShell>
  );
}
