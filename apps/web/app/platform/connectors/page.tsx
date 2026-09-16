import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { ConnectorMarketplace } from "@/components/views/connector-marketplace";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Connected Ecosystem | IW-Spine-Network",
  description:
    "Discover what the tools your team already uses can provide. Connect what is missing; SpineWorkspace brings the available information and actions into the work.",
};

export default function PlatformConnectorsPage() {
  return (
    <AppShell>
      <Suspense fallback={null}>
        <ConnectorMarketplace />
      </Suspense>
    </AppShell>
  );
}
