import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { PoliciesPanel } from "@/components/console/configure-panels";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";
import { loadFabricReadModel } from "@/lib/server/fabric";
import { compiledPolicyCatalogue } from "@/lib/server/configure-catalogue";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/configure/policies"
      title="Policy definitions"
      description="Inspect compiled policy definitions and configuration provenance separately from execution authority."
      binding="bound"
    >
      <PoliciesPanel key={scope} model={compiledPolicyCatalogue(loadFabricReadModel())} />
    </ConsolePage>
  );
}
