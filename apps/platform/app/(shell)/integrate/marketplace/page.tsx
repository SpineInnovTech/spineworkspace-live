import Link from "next/link";
import { Button } from "@spineworkspace/design-system";

import { ConsolePage } from "@/components/console/module-page";
import { SourcePanel } from "@/components/integration-manager/source-panel";
import { getViewer } from "@/lib/server/viewer";

export const metadata = { title: "Connector Marketplace — SpineWorkspace Platform" };

export default async function MarketplacePage() {
  const viewer = await getViewer();
  if (!viewer) return null;
  const scope = JSON.stringify([viewer.environment, viewer.tenantId, viewer.workspaceId, viewer.userId]);

  return (
    <ConsolePage
      route="/integrate/marketplace"
      actions={viewer.profile !== "guest" ? (
        <Button asChild variant="outline" size="sm">
          <Link href="/integrate#connect-provider">Connect a provider</Link>
        </Button>
      ) : null}
    >
      <SourcePanel
        surfaceId="marketplace"
        title="Provider catalog"
        scope={scope}
        description="Provider availability from Gateway. Open Integration Manager for accounts and authorization in your workspace."
      />
    </ConsolePage>
  );
}
