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
      title="MCP servers"
      description="Register existing endpoints and inspect the tenant registry."
      binding="bound"
    >
      <McpServersPanel key={scope} scope={scope} canManage={viewer.profile === "admin"} />
    </ConsolePage>
  );
}
