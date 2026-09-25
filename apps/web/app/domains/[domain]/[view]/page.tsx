import { redirect } from "next/navigation";
import { isValidDomainRoute } from "@/components/l1/domain-route-manifest";

/**
 * /domains/[domain]/[view] — compatibility redirect.
 *
 * This route does NOT independently render an operational Workbench view.
 * Knowing that someone wants Sales does not grant access to Sales Work.
 *
 * If a session exists, redirect to the canonical projection path:
 *   /workspace/work/{domain}/{view}
 *
 * If no session exists, redirect to the public domain landing:
 *   /domains/{domain}
 *
 * Authorization comes from: Authenticated Principal + Tenant + Workspace +
 * Membership + Role + Permissions + Entitlements — resolved by the gateway
 * through /workspace/work/[...view].
 */

interface DomainViewPageProps {
  params: Promise<{ domain: string; view: string }>;
}

export default async function DomainViewPage({ params }: DomainViewPageProps) {
  const { domain, view } = await params;

  if (!isValidDomainRoute(domain, view)) {
    redirect("/domains");
  }

  // The session cookie is set by Descope during authentication.
  // We check for its presence to determine if the user is authenticated.
  // The actual authorization is resolved by the gateway — this is just
  // a routing hint, not an authorization decision.
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const hasSession =
    cookieStore.has("iw_session") ||
    cookieStore.has("ds") ||
    cookieStore.has("__session");

  if (hasSession) {
    // Authenticated → canonical projection path (gateway resolves authority)
    redirect(`/workspace/work/${domain}/${view}`);
  }

  // Not authenticated → public domain landing
  redirect(`/domains/${domain}`);
}