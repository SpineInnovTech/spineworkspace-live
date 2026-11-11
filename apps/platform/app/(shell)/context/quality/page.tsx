import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { ContextPanel } from "@/components/console/context-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/context/quality"
      title="Context quality"
      description="Review domain coverage and freshness before using context for decisions."
      binding="bound"
    >
      <ContextPanel key={scope} scope={scope} workspaceId={viewer.workspaceId} />
    </ConsolePage>
  );
}
