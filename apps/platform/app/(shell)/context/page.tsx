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
      description="Inspect the coverage, freshness, and source evidence behind this workspace."
      binding="bound"
    >
      <div className="space-y-4">
        <nav aria-label="Related context views" className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/context/fabric">Spine Fabric Store</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/context/bundles">Bundles &amp; projections</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/context/files">Files &amp; documents</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/memory">Published memory</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/context/continuity">Continuity &amp; checkpoints</Link>
          </Button>
        </nav>
        <ContextPanel key={scope} scope={scope} workspaceId={viewer.workspaceId} />
      </div>
    </ConsolePage>
  );
}
import Link from "next/link";
import { Button } from "@spineworkspace/design-system/primitives";
