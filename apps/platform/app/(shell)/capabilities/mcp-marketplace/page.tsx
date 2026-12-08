import Link from "next/link";
import { Button, Panel, SourceStamp } from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { CATALOG_COUNTS, mcpItems } from "@/lib/catalog/catalog-items";
import { PROVISIONED_CATALOG_SOURCES } from "@/lib/catalog/provisioned-catalog.generated";
import { MCP_GATEWAY_URL } from "@/lib/runtime-url-bindings";
import { SPINE_NETWORK_RATIFIED_TOOLS } from "@spineworkspace/contracts";

export const metadata = {
  title: "MCP Marketplace — SpineWorkspace Platform",
};

/**
 * MCP Marketplace — PLT-MCP-001.
 *
 * Frame hierarchy: title and registry counts, the canonical workspace endpoint, then the server
 * table. Every value is the build catalog's own declaration; host counts are recorded bindings,
 * not verified access. Actions open the tenant pool or the host setup evidence.
 */
export default function McpMarketplacePage() {
  const items = mcpItems();
  return (
    <ConsolePage
      route="/capabilities/mcp-marketplace"
      title="MCP Marketplace"
      description={`mcp-registry · ${CATALOG_COUNTS.mcpServers} servers available · ${SPINE_NETWORK_RATIFIED_TOOLS.length} governed tools`}
      binding="bound"
    >
    <div data-uxpilot-frame="PLT-MCP-001" className="flex flex-col gap-5">

      <Panel
        title="Canonical workspace endpoint"
        description="One Streamable HTTP endpoint authorized through One Auth. The host keeps its own session; listing a server grants nothing."
        actions={
          <Button asChild size="sm" variant="outline">
            <Link href="/capabilities/mcp-pool">Open tenant registry</Link>
          </Button>
        }
      >
        <div className="space-y-2">
          <code className="block break-all rounded-md border border-border bg-muted/40 p-3 text-xs">{MCP_GATEWAY_URL}/mcp</code>
          <p className="text-sm leading-6 text-muted-foreground">
            Streamable HTTP · One Auth OAuth · {SPINE_NETWORK_RATIFIED_TOOLS.length} governed public
            semantic tools. Registration does not grant tool access; the host consents and the
            tenant pool records the endpoint.
          </p>
        </div>
      </Panel>

      <Panel
        title="MCP servers"
        description="Provisioned servers from the canonical registry config, with the hosts recorded for each binding."
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left text-sm leading-6">
            <thead>
              <tr className="text-muted-foreground">
                <th className="py-2 pr-4 font-medium">Server</th>
                <th className="py-2 pr-4 font-medium">Plane</th>
                <th className="py-2 pr-4 font-medium">Transport</th>
                <th className="py-2 pr-4 font-medium">Registry state</th>
                <th className="py-2 pr-4 font-medium">Activation</th>
                <th className="py-2 pr-4 font-medium">Recorded hosts</th>
                <th className="py-2 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const hostRoute = item.routes.find((route) => route.key === "host");
                const mcpRoute = item.routes.find((route) => route.key === "mcp");
                return (
                  <tr key={item.id} className="border-t border-border align-top">
                    <td className="py-3 pr-4">
                      <span className="block font-medium text-foreground">{item.title}</span>
                      <span className="block font-mono text-xs text-muted-foreground">{item.id}</span>
                    </td>
                    <td className="py-3 pr-4">{item.badges[0]?.label ?? "unreported"}</td>
                    <td className="py-3 pr-4">{item.subtitle}</td>
                    <td className="py-3 pr-4">{item.badges[1]?.label ?? "unreported"}</td>
                    <td className="py-3 pr-4">
                      {hostRoute ? hostRoute.detail ?? hostRoute.label : mcpRoute?.label ?? "No host on record"}
                    </td>
                    <td className="py-3 pr-4">{hostRoute ? "Recorded" : "None"}</td>
                    <td className="py-3">
                      <Button asChild size="sm" variant="link" className="h-auto px-0">
                        <Link href={hostRoute ? "/integrate/hosts" : "/capabilities/mcp-pool"}>
                          {hostRoute ? "Host setup" : "Register in pool"}
                        </Link>
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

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
