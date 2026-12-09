import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { AgentRegistryPanel } from "@/components/console/agent-registry-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Agent Registry — SpineWorkspace Platform",
};

/** Agent Registry: the intelligence runtime's registered agent definitions. */
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/agents/registry"
      title="Agent Registry"
      description="Agent definitions the intelligence runtime registers for discovery."
      binding="bound"
    >
      <AgentRegistryPanel key={scope} scope={scope} />
    </ConsolePage>
  );
}
