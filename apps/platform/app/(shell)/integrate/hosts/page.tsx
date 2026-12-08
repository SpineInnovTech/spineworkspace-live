import { SessionRecovery } from "@/components/shell/session-recovery";
import {
  Banner,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  PlatformBadge,
} from "@spineworkspace/design-system/primitives";
import { consoleRecordTitleClass } from "@/components/console/console-fields";
import { ConsolePage } from "@/components/console/module-page";
import { getHostRegistry } from "@/lib/host-projections";
import { getViewer } from "@/lib/server/viewer";
import { SourcePanel } from "@/components/integration-manager/source-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { ConnectAHost } from "@/components/catalog/connect-a-host";
import { hostItems } from "@/lib/catalog/catalog-items";
import { hostMcpEndpoint } from "@/lib/catalog/host-setup";
import { MCP_GATEWAY_URL } from "@/lib/runtime-url-bindings";

export default async function ConnectedHostsPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  const registry = getHostRegistry();
  const hosts = Object.values(registry.hosts ?? {});

  return (
    <ConsolePage
      route="/integrate/hosts"
      title="Connected AI Hosts"
      description="Host clients and their setup evidence: One Auth consent grants and OAuth setup receipts recorded by the Gateway."
      binding="bound"
    >
      <div data-uxpilot-frame="PLT-HST-001" className="flex flex-col gap-5">
        <ConnectAHost />
        <section aria-labelledby="supported-hosts" className="flex flex-col gap-3">
          <h2 id="supported-hosts" className="text-sm font-semibold">Supported AI hosts</h2>
          <CatalogBrowser items={hostItems()} noun="AI hosts" facetLabel="Kind" placeholder="Search hosts, e.g. Claude, ChatGPT, Cursor" routeFilter={false} hostEndpoint={hostMcpEndpoint(MCP_GATEWAY_URL)} />
        </section>
        <div id="tenant-host-inventory">
          <SourcePanel surfaceId="hosts" title="Tenant host inventory" scope={scope}
            description="Consent grants from the One Auth ledger and host setup receipts recorded at OAuth consent, shown as separate evidence. Authorization and usable tool access are checked independently; verify tools in the host itself." />
        </div>
        <details className="space-y-3 rounded-lg border border-border bg-card p-4 shadow-sm">
          <summary className={`cursor-pointer ${consoleRecordTitleClass}`}>Declared hosts</summary>
          <Banner variant="info" title="Registry configuration">
            These are the discovery paths declared in this build. The registry supplies neither observed client access nor health.
          </Banner>
          <CoreTable>
            <CoreTableHeader>
              <CoreTableRow>
                <CoreTableHead>Host</CoreTableHead>
                <CoreTableHead>Type</CoreTableHead>
                <CoreTableHead>Endpoint</CoreTableHead>
                <CoreTableHead>API version</CoreTableHead>
                <CoreTableHead>Discovery path</CoreTableHead>
                <CoreTableHead>Registry status</CoreTableHead>
              </CoreTableRow>
            </CoreTableHeader>
            <CoreTableBody>
              {hosts.map((h) => (
                <CoreTableRow key={h.id}>
                  <CoreTableCell className={consoleRecordTitleClass}>{h.name}</CoreTableCell>
                  <CoreTableCell>
                    <PlatformBadge variant="neutral">{h.type}</PlatformBadge>
                  </CoreTableCell>
                  <CoreTableCell className="font-mono text-sm leading-6 text-muted-foreground">{h.endpoint}</CoreTableCell>
                  <CoreTableCell className="font-mono text-sm leading-6 text-muted-foreground">{h.apiVersion}</CoreTableCell>
                  <CoreTableCell className="font-mono text-sm leading-6 text-muted-foreground">{h.discoveryUrl}</CoreTableCell>
                  <CoreTableCell>
                    <PlatformBadge variant="unbound">{h.status} · unverified</PlatformBadge>
                  </CoreTableCell>
                </CoreTableRow>
              ))}
            </CoreTableBody>
          </CoreTable>
        </details>
      </div>
    </ConsolePage>
  );
}
