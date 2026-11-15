import { redirect } from "next/navigation";
import { resolveDomainId } from "@/lib/domain-aliases";
import { isValidDomainRoute } from "@/components/l1/domain-route-manifest";

/**
 * /domains/[domain]/[view] — compatibility redirect.
 *
 * Resolves public domain name → internal canonical ID.
 * If session exists → redirect to /workspace/work/{internalId}/{view}
 * If no session → redirect to /domains/{publicName} (landing)
 *
 * Authorization comes from the gateway, not this route.
 */

interface DomainViewPageProps {
  params: Promise<{ domain: string; view: string }>;
}

export default async function DomainViewPage({ params }: DomainViewPageProps) {
  const { domain: publicName, view } = await params;

  const internalId = resolveDomainId(publicName);
  if (!internalId || !isValidDomainRoute(internalId, view)) {
    redirect("/domains");
  }

  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const hasSession =
    cookieStore.has("iw_session") ||
    cookieStore.has("ds") ||
    cookieStore.has("__session");

  if (hasSession) {
    redirect(`/workspace/work/${internalId}/${view}`);
  }

  redirect(`/domains/${publicName}`);
}