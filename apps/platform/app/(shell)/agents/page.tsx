import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { AgentRegistryPanel } from "@/components/console/agent-registry-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Agent Manager — SpineWorkspace Platform",
};

/**
 * Agent Manager: the runtime's registered agent definitions, with execution, governance and
 * observability on their own bound views.
 */
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/agents"
      title="Agent Manager"
      description="Registered agent definitions, runtime health and execution records."
      binding="bound"
    >
      <AgentRegistryPanel key={scope} scope={scope} />
    </ConsolePage>
  );
}
