import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { McpClientsPanel } from "@/components/console/mcp-clients-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "MCP Clients — SpineWorkspace Platform",
};

/**
 * MCP Clients: the tenant's registered client connections and their connector bindings, read from
 * the MCP inventory snapshot. Host consent stays with the host; this view grants nothing.
 */
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/capabilities/mcp-clients"
      title="MCP Clients & Bindings"
      description="Registered MCP client connections and the connector bindings recorded for this workspace."
      binding="contract"
    >
      <McpClientsPanel key={scope} scope={scope} />
    </ConsolePage>
  );
}
