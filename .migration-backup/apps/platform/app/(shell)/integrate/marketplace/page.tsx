import Link from "next/link";
import { getSerializableCatalog } from "@spineworkspace/connectors/catalog";
import { PLATFORM_CONNECTOR_PROVISION } from "@spineworkspace/connectors/registry";
import { CURATED_CONNECTORS } from "@spineworkspace/connectors/curated-catalog";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { AppCatalog } from "@/components/catalog/app-catalog";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { CATALOG_COUNTS, hostItems, mcpItems } from "@/lib/catalog/catalog-items";
import { readCollection } from "@/lib/console-collection";
import { readMarketplace } from "@/lib/server/console/marketplace";
import { getViewer } from "@/lib/server/viewer";
import { MCP_GATEWAY_URL } from "@/lib/runtime-url-bindings";
import { hostMcpEndpoint } from "@/lib/catalog/host-setup";

export const metadata = { title: "Connector Marketplace — SpineWorkspace Platform" };

const TABS = [
  { id: "apps", label: "Apps & connectors" },
  { id: "mcp", label: "MCP servers" },
  { id: "hosts", label: "AI hosts" },
  { id: "published", label: "Published listings" },
] as const;

const GATEWAY_STATE_COPY: Record<string, string> = {
  denied:
    "The Gateway did not authorize this read. No published listings are shown.",
  unbound:
    "The Gateway origin is not bound in this environment, so published listings cannot be read.",
  unavailable: "The Gateway did not answer. The provisioned catalogue above is unaffected.",
};

/**
 * Everything Spine can work with, provisioned with the release. The person's AI host owns the
 * connections it already has; Composio covers a person's own account; Spine connectors cover
 * the rest. Who has connected what is read in Integration Manager, never inferred here.
 */
export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const query = await searchParams;
  const tab = TABS.find((entry) => entry.id === query.tab)?.id ?? "apps";
  const provision = new Map(
    PLATFORM_CONNECTOR_PROVISION.map((entry) => [entry.connectorId, entry])
  );
  const connectors = getSerializableCatalog().map(({ id, name, category, authType }) => ({
    id,
    name,
    category,
    authType,
    plane: provision.get(id)?.provisioningPlane,
    subjects: [...(provision.get(id)?.supportedBindingSubjects ?? [])],
  }));

  const published = tab === "published" ? await readMarketplace(viewer) : null;
  const parsedPublished =
    published && published.state === "ready"
      ? readCollection(published.payload, ["listings", "apps", "items", "results"])
      : null;

  return (
    <ConsolePage
      route="/integrate/marketplace"
      title="Connector Marketplace"
      description={`${CURATED_CONNECTORS.length} curated apps for every domain first, then ${connectors.length} Spine connectors and the provisioned app catalog; ${CATALOG_COUNTS.mcpServers} MCP servers and ${CATALOG_COUNTS.hosts} AI hosts. A listing is not a connection.`}
    >
      <div data-uxpilot-frame="PLT-CON-001" className="flex flex-col gap-5">
        <p className="text-sm leading-6 text-muted-foreground">
          Catalog visibility never implies execution permission. A listing becomes usable only
          through the provider's own authorization and the workspace's governed connection.
        </p>
        <nav
          aria-label="Catalog"
          className="flex flex-wrap items-center gap-1 border-b border-border pb-3"
        >
          {TABS.map((entry) => (
            <Link
              key={entry.id}
              href={`/integrate/marketplace?tab=${entry.id}`}
              aria-current={tab === entry.id ? "page" : undefined}
              className={`rounded-sm px-4 py-2 text-sm font-medium ${tab === entry.id ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent"}`}
            >
              {entry.label}
            </Link>
          ))}
          <Link
            href="/integrate?view=connections"
            className="ml-auto text-sm font-medium text-link hover:underline"
          >
            Your connections
          </Link>
        </nav>
        {tab === "apps" ? <AppCatalog connectors={connectors} canConnect={viewer.profile !== "guest"} /> : null}
        {tab === "mcp" ? (
          <>
            <p className="text-sm text-muted-foreground">Catalog entries are not workspace registrations. <Link href="/capabilities/mcp-pool" className="font-medium text-link hover:underline">Open workspace MCP Pool</Link></p>
            <CatalogBrowser items={mcpItems()} noun="MCP servers" facetLabel="Plane" placeholder="Search MCP servers, e.g. GitHub, Notion, Stripe" />
          </>
        ) : null}
        {tab === "hosts" ? (
          <CatalogBrowser
            items={hostItems()}
            noun="AI hosts"
            facetLabel="Kind"
            placeholder="Search hosts, e.g. Claude, ChatGPT, Cursor"
            routeFilter={false}
            hostEndpoint={hostMcpEndpoint(MCP_GATEWAY_URL)}
          />
        ) : null}
        {tab === "published" && published ? (
          published.state !== "ready" ? (
            <p className="text-sm text-muted-foreground">{GATEWAY_STATE_COPY[published.state]}</p>
          ) : parsedPublished && parsedPublished.rows.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                    <th scope="col" className="px-4 py-2 font-medium">
                      Listing
                    </th>
                    <th scope="col" className="px-4 py-2 font-medium">
                      Declared
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {parsedPublished.rows.map((row) => (
                    <tr key={row.id} className="border-t border-border">
                      <td className="px-4 py-3 font-medium text-foreground">{row.id}</td>
                      <td className="px-4 py-3 text-muted-foreground">{row.cells.join(" · ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-muted-foreground">
                Read from <span className="font-mono">/api/v1/marketplace/apps</span>.
                Publication belongs to spine-marketplace; installation, activation and execution
                belong to the Platform.
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {parsedPublished && ["array", "listings", "apps", "items", "results"].includes(parsedPublished.shape)
                ? "The Gateway returned no displayable listings."
                : "The Gateway response did not contain the expected listings collection."}
            </p>
          )
        ) : null}
      </div>
    </ConsolePage>
  );
}
