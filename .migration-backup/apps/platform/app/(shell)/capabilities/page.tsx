import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { CapabilityPanel } from "@/components/console/capability-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { CATALOG_COUNTS, capabilityItems } from "@/lib/catalog/catalog-items";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Capabilities — SpineWorkspace Platform",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ capability?: string | string[] }>;
}) {
  const [viewer, { capability }] = await Promise.all([getViewer(), searchParams]);
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  // A display filter only. The evidence read still uses the current verified session.
  const initialSearch =
    typeof capability === "string" && /^[a-z0-9_.:-]{1,150}$/i.test(capability) ? capability : "";
  return (
    <ConsolePage
      route="/capabilities"
      title="Capability Manager"
      description="Explore activated business capabilities and inspect how each reaches its provider."
      binding="bound"
    >
      <div className="flex flex-col gap-6">
        <div id="workspace-capability-routes">
          <CapabilityPanel
            key={JSON.stringify([scope, initialSearch])}
            scope={scope}
            initialSearch={initialSearch}
          />
        </div>
        <section aria-labelledby="capability-catalog" className="flex flex-col gap-3">
          <div>
            <h2 id="capability-catalog" className="text-sm font-semibold">
              Capability catalog
            </h2>
            <p className="text-sm text-muted-foreground">
              {CATALOG_COUNTS.capabilities} provider-neutral capabilities. Each names its default
              policy and the routes that can satisfy it, the person&apos;s AI host first.
            </p>
          </div>
          <CatalogBrowser
            items={capabilityItems()}
            noun="capabilities"
            facetLabel="Domain"
            placeholder="Search capabilities, e.g. deal, invoice, ticket"
          />
        </section>
      </div>
    </ConsolePage>
  );
}
