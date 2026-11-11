import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import { Button, Panel } from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { ReadinessClient } from "@/components/overview/readiness-client";
import { ContinuityConsole } from "@/components/continuity/continuity-console";
import { getViewer } from "@/lib/server/viewer";
export const dynamic = "force-dynamic";
export default async function OverviewPage() {
  const viewer = await getViewer(); if (!viewer) return <SessionRecovery />;
  return <ConsolePage route="/" title="Overview" description={`${viewer.tenantId} · ${viewer.environment}`}><div className="space-y-6">
    <Panel title="Connect your tools" description="Browse the connector marketplace, authorize your own accounts, and review what Spine can access."><div className="flex flex-wrap gap-3">
      <Button asChild><Link href="/integrate">Open integrations</Link></Button><Button asChild variant="outline"><Link href="/integrate/marketplace">Browse marketplace</Link></Button>
    </div></Panel>
    <ReadinessClient scope={viewer} />
    <ContinuityConsole mode="summary" />
  </div></ConsolePage>;
}
