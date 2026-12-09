import Link from "next/link";
import { Banner, Button, Panel } from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";

export const metadata = { title: "Context Bundles & Projections | SpineWorkspace Platform" };

export default async function BundlesPage() {
  if (!(await getViewer())) return <SessionRecovery />;

  return (
    <ConsolePage route="/context/bundles" title="Context Bundles & Projections">
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Panel
            title="Context bundles"
            description="Versioned inputs scoped to a workspace and its authorized consumers."
          >
            <Banner variant="info" title="Bundle inventory unavailable">
              This workspace view cannot list bundles or inspect their assembly receipts yet.
              Context coverage does not establish that a bundle exists.
            </Banner>
          </Panel>
          <Panel
            title="Published projections"
            description="Read models derived from canonical records, separate from the records themselves."
          >
            <Banner variant="info" title="Projection inventory unavailable">
              Published versions and freshness are not available here. No refresh or publish action
              is offered without a scoped contract and readback.
            </Banner>
          </Panel>
        </div>
        <Panel
          title="Inspect related evidence"
          description="These views read their own sources; they do not report bundle or projection status."
        >
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/context">Context coverage</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/context/graph">Canonical records</Link>
            </Button>
          </div>
        </Panel>
      </div>
    </ConsolePage>
  );
}
