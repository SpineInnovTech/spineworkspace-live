import React from "react";
import { redirect } from "next/navigation";
import { identityEntryUrl, identityReturnTarget, type IdentitySearchParams } from "../../lib/auth-entry";

export const dynamic = "force-dynamic";

export default async function SignUpPage({ searchParams }: { searchParams: Promise<IdentitySearchParams> }) {
  const target = identityEntryUrl("signup", identityReturnTarget(await searchParams));
  if (target) redirect(target);

  return (
    <main>
      <h1>Account creation is unavailable</h1>
      <p>Your workspace administrator needs to configure the sign-in destination before you can continue.</p>
    </main>
  );
}
