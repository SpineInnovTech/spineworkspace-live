import { ConsolePage } from "@/components/console/module-page";
import { EntityGraph } from "@/components/context/entity-graph";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";
export const dynamic = "force-dynamic";
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return (
    <ConsolePage
      route="/context/graph"
      title="Canonical Entity Explorer"
      description="Inspect canonical entities, relationships and workspace admission evidence."
    >
      <div data-uxpilot-frame="PLT-SFS-004">
        <EntityGraph />
      </div>
    </ConsolePage>
  );
}
