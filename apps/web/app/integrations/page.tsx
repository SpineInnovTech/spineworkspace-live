import type { Metadata } from "next";
import { Suspense } from "react";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Connector Marketplace | IW-Spine-Network",
  description:
    "Connect your tools to the IW-Spine-Network. Every integration contributes its capability graph to Spine and becomes accessible to any connected AI runtime.",
};

import { AppShell } from "@/components/app-shell";
import { ConnectorMarketplace } from "@/components/views/connector-marketplace";

export default function IntegrationsPage() {
  return (
    <AppShell>
      <Suspense fallback={null}>
        <ConnectorMarketplace />
      </Suspense>
    </AppShell>
  );
}
