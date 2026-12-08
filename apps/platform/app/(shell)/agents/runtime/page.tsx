import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { AgentRuntimePanel } from "@/components/console/agent-runtime-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Agent Runtime — SpineWorkspace Platform",
};

/**
 * Agent Runtime: the iw-agent-runtime worker's own health read, relayed through the Gateway.
 * Bindings and stores are shown exactly as the runtime reports them; execution state stays with
 * the governance and Hermes views.
 */
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/agents/runtime"
      title="Agent Runtime"
      description="Live health and binding checks reported by the iw-agent-runtime worker."
      binding="contract"
    >
      <AgentRuntimePanel key={scope} scope={scope} />
    </ConsolePage>
  );
}
