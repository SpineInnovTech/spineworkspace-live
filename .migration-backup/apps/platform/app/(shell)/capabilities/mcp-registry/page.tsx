import { Banner, Panel } from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { CATALOG_COUNTS, mcpItems } from "@/lib/catalog/catalog-items";
import { PROVISIONED_CATALOG_SOURCES } from "@/lib/catalog/provisioned-catalog.generated";

export const metadata = {
  title: "MCP Registry — SpineWorkspace Platform",
};

/**
 * MCP Registry: the MCP server entries compiled into this build from the canonical registry
 * config. Lifecycle state is the build's declaration, not a live probe; tenant registrations and
 * tool access are established separately in the MCP pool and by each host's consent.
 */
export default function Page() {
  const items = mcpItems();
  return (
    <ConsolePage
      route="/capabilities/mcp-registry"
      title="MCP Registry"
      description={`${CATALOG_COUNTS.mcpServers} provisioned MCP servers from the canonical registry config.`}
      binding="bound"
    >
      <div className="flex flex-col gap-4">
        <Banner variant="info" title="Build declarations, not live probes">
          Registry state, activation and recorded host counts come from the committed catalog in this build.
          A registered server is not a tenant connection; the MCP pool registers endpoints and each host
          consents in its own environment.
        </Banner>
        <Panel
          title="Provisioned registry"
          description={`Source: ${PROVISIONED_CATALOG_SOURCES.mcpRegistry.path}. Host counts are catalog declarations.`}
        >
          <ul className="space-y-2">
            {items.map((item) => {
              const hostRoute = item.routes.find((route) => route.key === "host" || route.key === "mcp");
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3 text-sm leading-6 shadow-sm"
                >
                  <div className="min-w-0">
                    <span className="block font-medium">{item.title}</span>
                    <span className="block text-muted-foreground">{item.subtitle}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
                    {item.badges.map((badge) => (
                      <span key={badge.label} className="rounded-full border border-border px-2 py-0.5 text-xs">
                        {badge.label}
                      </span>
                    ))}
                    {hostRoute ? <span className="text-xs">{hostRoute.label}</span> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </ConsolePage>
  );
}
