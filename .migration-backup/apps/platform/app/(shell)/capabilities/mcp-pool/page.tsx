import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { McpServersPanel } from "@/components/console/mcp-servers-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/capabilities/mcp-pool"
      title="Capability Fabric & MCP Pool"
      description="Manage capabilities and org MCP bindings. Inspect JSON-RPC requests for governed host access."
      binding="bound"
    >
      <div data-uxpilot-frame="PLT-CAP-001">
        <McpServersPanel key={scope} scope={scope} canManage={viewer.profile === "admin"} />
      </div>
    </ConsolePage>
  );
}
