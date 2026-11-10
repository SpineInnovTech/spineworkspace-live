import { SessionRecovery } from "@/components/shell/session-recovery";
import {
  Banner,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  hasData,
  Panel,
  PlatformBadge,
  SourceStamp,
  StateSurface,
  StatusPill,
  withStaleness,
  type StatusTone,
} from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { readContinuity, readPromotion, STALE_AFTER_MS, type ContinuityRunRow } from "@/lib/server/console/contracts";
import { getViewer } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";

const runTone: Record<ContinuityRunRow["status"], StatusTone> = {
  running: "info",
  verifying: "info",
  reconciling: "warning",
  complete: "success",
  failed: "danger",
};

/**
 * Memory & Continuity — continuity runs and checkpoints for this tenant, plus
 * promotion state. Promotion is shown as state, never as an approval queue.
 */
export default async function ContinuityPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const [continuity, promotion] = await Promise.all([
    readContinuity(viewer).then((s) => withStaleness(s, STALE_AFTER_MS)),
    readPromotion(viewer).then((s) => withStaleness(s, STALE_AFTER_MS)),
  ]);

  return (
    <ConsolePage route="/context/continuity">
      <div className="flex flex-col gap-4">
        <Panel title="Continuity runs" description="spine.continuity_runs · newest first">
          <StateSurface state={continuity}>
            {(d, stale) => (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap gap-2 text-xs">
                  {(Object.keys(d.counts) as Array<keyof typeof d.counts>).map((k) => (
                    <StatusPill key={k} tone={runTone[k]}>
                      {d.counts[k]} {k}
                    </StatusPill>
                  ))}
                  <span className="ml-auto text-muted-foreground">
                    {d.checkpointCount} checkpoints
                    {d.lastCheckpointAt ? ` · last ${new Date(d.lastCheckpointAt).toLocaleString()}` : ""}
                  </span>
                </div>
                <div className="rounded-lg border border-border">
                  <CoreTable>
                    <CoreTableHeader>
                      <CoreTableRow>
                        <CoreTableHead>Run</CoreTableHead>
                        <CoreTableHead>Capability</CoreTableHead>
                        <CoreTableHead>Initiated by</CoreTableHead>
                        <CoreTableHead>Status</CoreTableHead>
                        <CoreTableHead>Started</CoreTableHead>
                        <CoreTableHead>Completed</CoreTableHead>
                      </CoreTableRow>
                    </CoreTableHeader>
                    <CoreTableBody>
                      {d.recent.map((r) => (
                        <CoreTableRow key={r.id}>
                          <CoreTableCell className="font-mono text-[11px]">{r.id.slice(0, 8)}</CoreTableCell>
                          <CoreTableCell className="font-mono text-[11px]">{r.capabilityId ?? "—"}</CoreTableCell>
                          <CoreTableCell className="font-mono text-[11px] text-muted-foreground">{r.initiatingPrincipal}</CoreTableCell>
                          <CoreTableCell>
                            <StatusPill tone={runTone[r.status]}>{r.status}</StatusPill>
                            {r.failureReason ? <p className="mt-0.5 text-[10px] text-destructive">{r.failureReason}</p> : null}
                          </CoreTableCell>
                          <CoreTableCell className="font-mono text-[11px] text-muted-foreground">{new Date(r.startedAt).toLocaleString()}</CoreTableCell>
                          <CoreTableCell className="font-mono text-[11px] text-muted-foreground">
                            {r.completedAt ? new Date(r.completedAt).toLocaleString() : "—"}
                          </CoreTableCell>
                        </CoreTableRow>
                      ))}
                    </CoreTableBody>
                  </CoreTable>
                </div>
                {hasData(continuity) ? <SourceStamp source={continuity.source} stale={stale} /> : null}
              </div>
            )}
          </StateSurface>
        </Panel>

        <Panel title="Promotion state" description="spine.promotion_queue · recorded divergence from the D1 canonical queue">
          <div id="promotion" className="flex flex-col gap-3">
            <Banner variant="warning" title="State, not a queue">
              Promotion Queue candidates are D1 operational state. This table reads the Neon
              projection the pipeline writes; it is visibility only and offers no approve action.
            </Banner>
            <StateSurface state={promotion}>
              {(d, stale) => (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(d.byState).map(([k, v]) => (
                      <PlatformBadge key={k} variant="neutral">
                        {v} {k}
                      </PlatformBadge>
                    ))}
                  </div>
                  <div className="rounded-lg border border-border">
                    <CoreTable>
                      <CoreTableHeader>
                        <CoreTableRow>
                          <CoreTableHead>Promotion</CoreTableHead>
                          <CoreTableHead>Scope</CoreTableHead>
                          <CoreTableHead>Type</CoreTableHead>
                          <CoreTableHead>State</CoreTableHead>
                          <CoreTableHead className="text-right">Confidence</CoreTableHead>
                          <CoreTableHead>Authority required</CoreTableHead>
                        </CoreTableRow>
                      </CoreTableHeader>
                      <CoreTableBody>
                        {d.recent.map((p) => (
                          <CoreTableRow key={p.promotionId}>
                            <CoreTableCell className="font-mono text-[11px]">{p.promotionId.slice(0, 12)}</CoreTableCell>
                            <CoreTableCell className="text-xs">{p.scope}</CoreTableCell>
                            <CoreTableCell className="text-xs">{p.candidateType} · {p.assetClass}</CoreTableCell>
                            <CoreTableCell><PlatformBadge variant="neutral">{p.state}</PlatformBadge></CoreTableCell>
                            <CoreTableCell className="text-right font-mono text-xs tabular-nums">{p.confidence.toFixed(2)}</CoreTableCell>
                            <CoreTableCell className="font-mono text-[11px] text-muted-foreground">{p.authorityRequired ?? "—"}</CoreTableCell>
                          </CoreTableRow>
                        ))}
                      </CoreTableBody>
                    </CoreTable>
                  </div>
                  {hasData(promotion) ? <SourceStamp source={promotion.source} stale={stale} /> : null}
                </div>
              )}
            </StateSurface>
          </div>
        </Panel>
      </div>
    </ConsolePage>
  );
}
