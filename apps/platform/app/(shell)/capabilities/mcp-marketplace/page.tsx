import Link from "next/link";
import { Banner, Button, SourceStamp } from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { CATALOG_COUNTS, mcpItems } from "@/lib/catalog/catalog-items";
import { PROVISIONED_CATALOG_SOURCES } from "@/lib/catalog/provisioned-catalog.generated";

/**
 * MCP Marketplace: the discoverable servers in the canonical MCP registry, with the hosts that
 * already hold each connection.
 */
export default function McpMarketplacePage() {
  return (
    <ConsolePage route="/capabilities/mcp-marketplace" description={`${CATALOG_COUNTS.mcpServers} servers in the MCP registry`}>
      <div className="flex flex-col gap-4">
        <Banner variant="info" title="The host holds the connection">
          A server shown as connected in a host is signed in through that host, and Spine does not hold its credential.{" "}
          <Button asChild variant="link" className="h-auto px-0">
            <Link href="/capabilities/mcp-pool">Open the tenant registry</Link>
          </Button>{" "}
          to register an endpoint for this workspace. Registration does not grant tool access.
        </Banner>
        <CatalogBrowser items={mcpItems()} noun="MCP servers" facetLabel="Plane" placeholder="Search MCP servers, e.g. GitHub, Notion, Stripe" />
        <SourceStamp
          source={{
            name: PROVISIONED_CATALOG_SOURCES.mcpRegistry.path,
            contract: "provisioned catalog",
          }}
        />
      </div>
    </ConsolePage>
  );
}
