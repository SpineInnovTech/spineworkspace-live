import { ConsolePage } from "@/components/console/module-page";
import { KnowledgePanel } from "@/components/console/knowledge-panel";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/context/knowledge"
      description="Search authorized documents and evidence through the shared Platform."
      binding="bound"
    >
      <KnowledgePanel key={scope} scope={scope} />
    </ConsolePage>
  );
}
