import { SessionRecovery } from "@/components/shell/session-recovery";
import { Banner, hasData, PlatformBadge, SourceStamp, StateSurface, withStaleness } from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { ReconciliationTable } from "@/components/pipelines/reconciliation-table";
import { readReconciliation, STALE_AFTER_MS } from "@/lib/server/console/contracts";
import { getViewer } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";

/**
 * Reconciliation — spine.reconciliation_records, tenant-scoped. Visibility
 * into verification and reconciliation outcomes; not a pipeline health signal.
 */
export default async function ReconciliationPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const state = await readReconciliation(viewer).then((s) => withStaleness(s, STALE_AFTER_MS));

  return (
    <ConsolePage route="/pipelines/reconciliation">
      <div className="flex flex-col gap-3">
        <Banner variant="info" title="Visibility only">
          Records show whether verified outcomes matched canonical state. They do not describe
          pipeline health; that needs its own contract.
        </Banner>
        <StateSurface state={state}>
          {(d, stale) => (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                {Object.entries(d.byState).map(([k, v]) => (
                  <PlatformBadge key={k} variant={k === "mismatch" ? "warning" : k === "matched" ? "success" : "neutral"}>
                    {v} {k}
                  </PlatformBadge>
                ))}
              </div>
              <ReconciliationTable rows={d.recent} />
              {hasData(state) ? <SourceStamp source={state.source} stale={stale} /> : null}
            </div>
          )}
        </StateSurface>
      </div>
    </ConsolePage>
  );
}
