import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { RoutesPanel } from "@/components/console/configure-panels";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/configure/routes"
      title="Integration Routes & Mapping"
      description="Map provider data to canonical Spine Fabric entities through governed routes."
      binding="bound"
    >
      <div data-uxpilot-frame="PLT-RTE-001">
        <RoutesPanel key={scope} scope={scope} />
      </div>
    </ConsolePage>
  );
}
