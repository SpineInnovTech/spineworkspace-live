import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { CapabilityPanel } from "@/components/console/capability-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { CATALOG_COUNTS, capabilityItems } from "@/lib/catalog/catalog-items";
import { getViewer } from "@/lib/server/viewer";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/capabilities"
      title="Capability Manager"
      description="Explore activated business capabilities and inspect how each reaches its provider."
      binding="bound"
    >
      <div className="flex flex-col gap-6">
        <CapabilityPanel key={scope} scope={scope} />
        <section aria-labelledby="capability-catalog" className="flex flex-col gap-3">
          <div>
            <h2 id="capability-catalog" className="text-sm font-semibold">Capability catalog</h2>
            <p className="text-sm text-muted-foreground">
              {CATALOG_COUNTS.capabilities} provider-neutral capabilities. Each names its default policy and the routes that can satisfy it, the person&apos;s AI host first.
            </p>
          </div>
          <CatalogBrowser items={capabilityItems()} noun="capabilities" facetLabel="Domain" placeholder="Search capabilities, e.g. deal, invoice, ticket" />
        </section>
      </div>
    </ConsolePage>
  );
}
