import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import {
  Button,
  EventItem,
  EventTimeline,
  hasData,
  Panel,
  SourceStamp,
  StateSurface,
  StatusPill,
  withStaleness,
  type StatusTone,
} from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { ReadinessClient } from "@/components/overview/readiness-client";
import { SummaryTile } from "@/components/overview/summary-tile";
import {
  readContinuity,
  readPromotion,
  readReconciliation,
  STALE_AFTER_MS,
  type ContinuityRunRow,
} from "@/lib/server/console/contracts";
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
 * Overview — Summary archetype. Exceptions first, then readiness, then recent
 * activity. Every tile is stamped with the source and the verification time.
 * Sources: spine.continuity_runs, spine.reconciliation_records,
 * spine.promotion_queue — read tenant-scoped through the console aggregation
 * layer. Nothing on this page is computed locally or seeded.
 */
export default async function OverviewPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const [continuity, reconciliation, promotion] = await Promise.all([
    readContinuity(viewer).then((s) => withStaleness(s, STALE_AFTER_MS)),
    readReconciliation(viewer).then((s) => withStaleness(s, STALE_AFTER_MS)),
    readPromotion(viewer).then((s) => withStaleness(s, STALE_AFTER_MS)),
  ]);

  const failedRuns = hasData(continuity) ? continuity.data.counts.failed : null;
  const openMismatches = hasData(reconciliation) ? reconciliation.data.byState.mismatch : null;
  const awaitingAuthority = hasData(promotion)
    ? promotion.data.recent.filter((p) => p.authorityRequired && p.state === "candidate").length
    : null;

  return (
    <ConsolePage
      route="/"
      title="Overview"
      description={`${viewer.tenantId} · ${viewer.environment}`}
    >
      <div className="flex flex-col gap-6">
        <Panel
          title="Connect your tools"
          description="Browse the connector marketplace, authorize your own accounts, and review what Spine can access."
        >
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/integrate">Open integrations</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/integrate/marketplace">Browse marketplace</Link>
            </Button>
          </div>
        </Panel>
        <section aria-labelledby="exceptions-heading" className="flex flex-col gap-3">
          <h2
            id="exceptions-heading"
            className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
          >
            Exceptions
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <SummaryTile
              label="Failed continuity runs"
              state={continuity}
              href="/context/continuity"
              bindHref="/developers"
              render={(d) => ({
                value: String(d.counts.failed),
                tone: d.counts.failed > 0 ? "danger" : "success",
                detail: `${d.total} runs · ${d.counts.running + d.counts.verifying + d.counts.reconciling} in flight`,
              })}
            />
            <SummaryTile
              label="Open reconciliation mismatches"
              state={reconciliation}
              href="/pipelines/reconciliation"
              bindHref="/developers"
              render={(d) => ({
                value: String(d.byState.mismatch),
                tone: d.byState.mismatch > 0 ? "warning" : "success",
                detail: `${d.byState.pending} pending · ${d.byState.matched} matched · ${d.byState.resolved} resolved`,
              })}
            />
            <SummaryTile
              label="Promotion candidates needing authority"
              state={promotion}
              href="/context/continuity#promotion"
              bindHref="/developers"
              render={(d) => ({
                value: String(
                  d.recent.filter((p) => p.authorityRequired && p.state === "candidate").length
                ),
                tone: "info",
                detail: (
                  <>
                    {Object.entries(d.byState)
                      .map(([k, v]) => `${v} ${k}`)
                      .join(" · ")}
                    <span className="block text-[10px]">
                      promotion state only — not an approval queue
                    </span>
                  </>
                ),
              })}
            />
          </div>
          {failedRuns === 0 && openMismatches === 0 && awaitingAuthority === 0 ? (
            <p className="text-xs text-muted-foreground">No exceptions in bound sources.</p>
          ) : null}
        </section>

        <div className="grid gap-4 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <ReadinessClient scope={viewer} />
          </div>

          <div className="lg:col-span-3">
            <Panel
              title="Recent activity"
              description="Continuity runs for this tenant, newest first."
              actions={
                <Link
                  href="/context/continuity"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  All runs
                </Link>
              }
            >
              <StateSurface
                state={continuity}
                bindAction={
                  <Link
                    href="/developers"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    See contract
                  </Link>
                }
              >
                {(d, stale) => (
                  <div className="flex flex-col gap-3">
                    <EventTimeline>
                      {d.recent.map((run) => (
                        <EventItem
                          key={run.id}
                          title={run.capabilityId ?? "Continuity run"}
                          timestamp={new Date(run.startedAt).toLocaleString()}
                          source={run.initiatingPrincipal}
                          tone={runTone[run.status]}
                        >
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <StatusPill tone={runTone[run.status]}>{run.status}</StatusPill>
                            <span className="font-mono text-muted-foreground">
                              {run.id.slice(0, 8)}
                            </span>
                            {run.workId ? (
                              <span className="font-mono text-muted-foreground">
                                work {run.workId}
                              </span>
                            ) : null}
                            {run.failureReason ? (
                              <span className="text-destructive">{run.failureReason}</span>
                            ) : null}
                          </div>
                        </EventItem>
                      ))}
                    </EventTimeline>
                    <SourceStamp
                      source={
                        continuity.kind === "stale" || continuity.kind === "ok"
                          ? continuity.source
                          : { name: "spine.continuity_runs" }
                      }
                      stale={stale}
                    />
                  </div>
                )}
              </StateSurface>
            </Panel>
          </div>
        </div>
      </div>
    </ConsolePage>
  );
}
