import {
  AssetTypeBadge,
  Banner,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  PlatformBadge,
  SourceStamp,
} from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { PLATFORM_MCP_POOL } from "@/lib/mcp-pool";

/**
 * MCP Pool — reference catalog of the platform's MCP capabilities. Connection
 * status and permissions are not verified here; the status column says so.
 */
export default function McpPoolPage() {
  const pool = PLATFORM_MCP_POOL;
  return (
    <ConsolePage route="/capabilities/mcp-pool" description={`${pool.name} · v${pool.version}`}>
      <div className="flex flex-col gap-3">
        <Banner variant="info" title="Reference catalog">
          Entries come from the committed MCP pool definition. Reachability and grants are not
          checked on this page.
        </Banner>
        <div className="rounded-lg border border-border bg-card">
          <CoreTable>
            <CoreTableHeader>
              <CoreTableRow>
                <CoreTableHead>Capability</CoreTableHead>
                <CoreTableHead>Type</CoreTableHead>
                <CoreTableHead>Provider</CoreTableHead>
                <CoreTableHead>Endpoint</CoreTableHead>
                <CoreTableHead className="text-right">Tools</CoreTableHead>
                <CoreTableHead>Catalog state</CoreTableHead>
              </CoreTableRow>
            </CoreTableHeader>
            <CoreTableBody>
              {pool.capabilities.map((c) => (
                <CoreTableRow key={c.id}>
                  <CoreTableCell>
                    <p className="text-xs font-medium">{c.name}</p>
                    <p className="font-mono text-[10px] text-muted-foreground">{c.id} · v{c.version}</p>
                  </CoreTableCell>
                  <CoreTableCell><AssetTypeBadge type="mcp-server" /></CoreTableCell>
                  <CoreTableCell className="text-xs">{c.provider}</CoreTableCell>
                  <CoreTableCell className="font-mono text-[11px] text-muted-foreground">{c.endpoint}</CoreTableCell>
                  <CoreTableCell className="text-right font-mono text-xs tabular-nums">{c.tools.length}</CoreTableCell>
                  <CoreTableCell>
                    <PlatformBadge variant={c.enabled ? "neutral" : "warning"}>
                      {c.enabled ? "enabled" : "disabled"} · unverified
                    </PlatformBadge>
                  </CoreTableCell>
                </CoreTableRow>
              ))}
            </CoreTableBody>
          </CoreTable>
        </div>
        <SourceStamp
          source={{
            name: "lib/mcp-pool · PLATFORM_MCP_POOL",
            contract: `catalog lastUpdated ${pool.lastUpdated.toISOString().slice(0, 10)}`,
            verifiedAt: new Date().toISOString(),
          }}
        />
      </div>
    </ConsolePage>
  );
}
