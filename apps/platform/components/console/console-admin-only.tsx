import Link from "next/link";
import { Banner } from "@spineworkspace/design-system/primitives";

/**
 * Locked state for an admin-only Console area (ADR-2026-12-02-01, decision 4).
 * The page renders this instead of any data; the member keeps the navigation
 * entry, the explanation and a way back.
 */
export function ConsoleAdminOnly({ organization }: { organization?: string | null }) {
  return (
    <Banner variant="policy" title="Organization owners and admins only">
      <p>Ask an owner or admin of {organization ?? "this organization"} for access.</p>
      <p className="mt-2">
        <Link href="/" className="font-medium text-link underline-offset-2 hover:underline">
          Back to Overview
        </Link>
      </p>
    </Banner>
  );
}
