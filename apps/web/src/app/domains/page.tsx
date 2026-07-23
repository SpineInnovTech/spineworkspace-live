import type { Metadata } from "next";
import { DomainSwitcherGrid } from "./_components/domain-switcher-grid";

export const metadata: Metadata = {
  title: "Domain Workspaces | IntegrateWise",
  description: "Choose a domain workspace — every domain is a projection of the same Spine SSOT.",
};

export default function DomainsPage() {
  return <DomainSwitcherGrid />;
}
