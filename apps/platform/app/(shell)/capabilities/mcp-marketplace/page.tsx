import Link from "next/link";
import { AssetTypeBadge, Banner, Button, PlatformBadge, SourceStamp } from "@spineworkspace/design-system/primitives";
import { consoleRecordTitleClass } from "@/components/console/console-fields";
import { ConsolePage } from "@/components/console/module-page";
import { MCP_SERVERS } from "@/lib/mcp-server-registry";

const statusTone = { active: "success", beta: "info", deprecated: "warning" } as const;

/**
 * MCP Marketplace — catalog of MCP servers from the committed registry.
 */
export default function McpMarketplacePage() {
  const servers = Object.values(MCP_SERVERS);
  return (
    <ConsolePage
      route="/capabilities/mcp-marketplace"
      description={`${servers.length} servers in the registry`}
    >
      <div className="flex flex-col gap-3">
        <Banner variant="info" title="Catalog">
          Reference entries describe available servers.{" "}
          <Button asChild variant="link" className="h-auto px-0">
            <Link href="/capabilities/mcp-pool">Open the tenant registry</Link>
          </Button>{" "}
          to register an existing endpoint and inspect its discovery status. Registration does not
          grant tool access.
        </Banner>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {servers.map((s) => (
            <li
              key={s.id}
              className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className={`truncate ${consoleRecordTitleClass}`}>{s.name}</p>
                  <p className="truncate font-mono text-sm leading-6 text-muted-foreground">
                    {s.id} · v{s.version} · {s.vendor}
                  </p>
                </div>
                <PlatformBadge variant={statusTone[s.status]}>{s.status}</PlatformBadge>
              </div>
              <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
                {s.description}
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 text-sm leading-6 text-muted-foreground">
                <AssetTypeBadge type="mcp-server" />
                <span>{s.tools.length} tools</span>
                <span aria-hidden>·</span>
                <span>{s.resources.length} resources</span>
                <span aria-hidden>·</span>
                <span className="font-mono">{s.authType}</span>
              </div>
            </li>
          ))}
        </ul>
        <SourceStamp
          source={{
            name: "lib/mcp-server-registry · MCP_SERVERS",
            contract: "committed registry",
            verifiedAt: new Date().toISOString(),
          }}
        />
      </div>
    </ConsolePage>
  );
}
