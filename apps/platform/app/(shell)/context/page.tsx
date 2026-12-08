import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { ContextPanel } from "@/components/console/context-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Business Context — SpineWorkspace Platform",
};

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/context"
      title="Business context"
      description="Inspect the coverage, freshness, and source evidence behind this workspace."
      binding="bound"
    >
      <ContextPanel key={scope} scope={scope} workspaceId={viewer.workspaceId} />
    </ConsolePage>
  );
}
