import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { DomainWorkspaceShell } from "@/components/l1/domains/domain-route-shell";
import { isValidDomainRoute } from "@/components/l1/domains/domain-route-manifest";

/**
 * Domain workspace layout.
 *
 * Owns the persistent chrome for /domains/[domain] and every view beneath it:
 * the sidebar and the ActiveContextProvider that the Twin controls and
 * contextual capabilities depend on. Because this is a layout, neither is torn
 * down when the [view] segment changes.
 */
export default async function DomainLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ domain: string }>;
}) {
  const { domain } = await params;
  if (!isValidDomainRoute(domain)) notFound();

  return <DomainWorkspaceShell domainId={domain}>{children}</DomainWorkspaceShell>;
}
