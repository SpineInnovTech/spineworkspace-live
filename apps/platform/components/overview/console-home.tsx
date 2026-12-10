import { WorkspaceOverview } from "@/components/control-plane/workspace-overview";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";

/**
 * Overview route: the workspace control plane overview from the UX Pilot Platform Console set
 * (design 14). The viewer is resolved on the server; every value on the page is a Gateway-backed
 * Board or Govern read for that viewer's organization and workspace.
 */
export async function ConsoleHome() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return <WorkspaceOverview />;
}
