import {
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
import { getHostRegistry } from "@/lib/host-projections";

/**
 * Connected Hosts — the host registry the platform projects connectors from.
 * The registry is configuration; live reachability is not verified on this
 * page, and the status column says so.
 */
export default function ConnectedHostsPage() {
  const registry = getHostRegistry();
  const hosts = Object.values(registry.hosts ?? {});

  return (
    <ConsolePage route="/integrate/hosts">
      <div className="flex flex-col gap-3">
        <Banner variant="info" title="Registry view">
          Hosts listed from the platform host registry. Connection health is not verified here;
          run a host check from the host detail to confirm reachability.
        </Banner>
        <div className="rounded-lg border border-border bg-card">
          <CoreTable>
            <CoreTableHeader>
              <CoreTableRow>
                <CoreTableHead>Host</CoreTableHead>
                <CoreTableHead>Type</CoreTableHead>
                <CoreTableHead>Endpoint</CoreTableHead>
                <CoreTableHead>API</CoreTableHead>
                <CoreTableHead>Registry status</CoreTableHead>
              </CoreTableRow>
            </CoreTableHeader>
            <CoreTableBody>
              {hosts.map((h) => (
                <CoreTableRow key={h.id}>
                  <CoreTableCell className="text-xs font-medium">{h.name}</CoreTableCell>
                  <CoreTableCell>
                    <PlatformBadge variant="neutral">{h.type}</PlatformBadge>
                  </CoreTableCell>
                  <CoreTableCell className="font-mono text-[11px] text-muted-foreground">{h.endpoint}</CoreTableCell>
                  <CoreTableCell className="font-mono text-[11px] text-muted-foreground">{h.apiVersion}</CoreTableCell>
                  <CoreTableCell>
                    <PlatformBadge variant="unbound">{h.status} · unverified</PlatformBadge>
                  </CoreTableCell>
                </CoreTableRow>
              ))}
            </CoreTableBody>
          </CoreTable>
        </div>
        <SourceStamp
          source={{
            name: "lib/host-projections · CONNECTOR_HOSTS",
            contract: "static registry · no liveness check",
            verifiedAt: new Date().toISOString(),
          }}
        />
      </div>
    </ConsolePage>
  );
}
