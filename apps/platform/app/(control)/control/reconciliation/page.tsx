import {
  Banner,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  hasData,
  SourceStamp,
  StateSurface,
} from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { readReconciliationFailuresFleet } from "@/lib/server/console/fleet";
import { requirePlatformOwner } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";

/**
 * Reconciliation Failures — fleet view. Counts per tenant only; no record
 * content crosses the operator boundary.
 */
export default async function ControlReconciliationPage() {
  const viewer = await requirePlatformOwner();
  const state = await readReconciliationFailuresFleet(viewer);

  return (
    <ConsolePage route="/control/reconciliation" description="Counts per tenant. No business data.">
      <div className="flex flex-col gap-3">
        <Banner variant="policy" title="Operator view">
          Only counts of mismatched or failed records per tenant are read. Record contents stay
          inside the tenant boundary.
        </Banner>
        <StateSurface state={state}>
          {(rows) => (
            <div className="flex flex-col gap-3">
              <div className="rounded-lg border border-border bg-card">
                <CoreTable>
                  <CoreTableHeader>
                    <CoreTableRow>
                      <CoreTableHead>Tenant</CoreTableHead>
                      <CoreTableHead className="text-right">Mismatch</CoreTableHead>
                      <CoreTableHead className="text-right">Verification failed</CoreTableHead>
                      <CoreTableHead>Latest</CoreTableHead>
                    </CoreTableRow>
                  </CoreTableHeader>
                  <CoreTableBody>
                    {rows.map((r) => (
                      <CoreTableRow key={r.tenantId}>
                        <CoreTableCell className="font-mono text-xs">{r.tenantId}</CoreTableCell>
                        <CoreTableCell className="text-right font-mono text-xs tabular-nums">{r.mismatch}</CoreTableCell>
                        <CoreTableCell className="text-right font-mono text-xs tabular-nums">{r.verificationFailed}</CoreTableCell>
                        <CoreTableCell className="font-mono text-[11px] text-muted-foreground">{new Date(r.latestAt).toLocaleString()}</CoreTableCell>
                      </CoreTableRow>
                    ))}
                  </CoreTableBody>
                </CoreTable>
              </div>
              {hasData(state) ? <SourceStamp source={state.source} /> : null}
            </div>
          )}
        </StateSurface>
      </div>
    </ConsolePage>
  );
}
