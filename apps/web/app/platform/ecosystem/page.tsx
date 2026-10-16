import type { Metadata } from "next";
import { Suspense } from "react";
import { IntegrationHub } from "@/components/l1/bizops/integrations-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Connected Ecosystem | SpineWorkspace",
  description:
    "The resolved connected estate — hosts, provider identities, auth bindings, and connection routes discovered through existing connections, persisted in Spine.",
};

export default function PlatformEcosystemPage() {
  return (
    <Suspense fallback={null}>
      <IntegrationHub initialTab="estate" />
    </Suspense>
  );
}
