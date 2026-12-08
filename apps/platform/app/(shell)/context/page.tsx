import Link from "next/link";
import { Button, Panel } from "@spineworkspace/design-system/primitives";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { ContextPanel } from "@/components/console/context-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Living Context & Memory | SpineWorkspace Platform",
};

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/context"
      title="Living Context & Memory"
      description="See what this workspace knows, how current it is, and where that evidence came from."
      binding="bound"
    >
      <div data-uxpilot-candidate="3WdyFiHaJahv2FjW5qTh" className="space-y-4">
        <ContextPanel key={scope} scope={scope} workspaceId={viewer.workspaceId} />
        <Panel
          title="Published memory"
          description="Read approved promotions for this workspace. Pending triage and private recall are not published memory."
        >
          <nav aria-label="Related context views" className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="min-h-11">
              <Link href="/memory">Open published memory</Link>
            </Button>
            <Button asChild variant="outline" className="min-h-11">
              <Link href="/context/fabric">Fabric records</Link>
            </Button>
            <Button asChild variant="outline" className="min-h-11">
              <Link href="/context/bundles">Bundles &amp; projections</Link>
            </Button>
            <Button asChild variant="outline" className="min-h-11">
              <Link href="/context/files">Files &amp; documents</Link>
            </Button>
            <Button asChild variant="outline" className="min-h-11">
              <Link href="/context/continuity">Continuity &amp; checkpoints</Link>
            </Button>
          </nav>
        </Panel>
      </div>
    </ConsolePage>
  );
}
