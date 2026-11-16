"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Banner, Button, consoleFieldLabelClass, Panel, StatusPill } from "@spineworkspace/design-system/primitives";
import { consoleFactMonoClass, consoleFactValueClass, consoleRecordClass, consoleRecordTitleClass } from "./console-fields";
import { TWIN_HOME_ROUTE } from "@/lib/console-navigation";
import {
  evaluateSnapshotTrust,
  subscribeContextExpiry,
  type ContextEvidence,
} from "@/lib/context-snapshot";
import {
  EvidenceLinks,
  EvidenceStatus,
  Metric,
  RefreshEvidence,
  label,
  useConsoleEvidence,
} from "./evidence-client";

export function ContextPanel({ scope, workspaceId }: { scope: string; workspaceId: string }) {
  const read = useConsoleEvidence<ContextEvidence>(scope, "context");
  const [gapsOnly, setGapsOnly] = useState(false);
  const [, setClockTick] = useState(0);
  const snapshot = read.error ? undefined : read.data?.snapshot;
  const evidence = snapshot ? { snapshot, trust: evaluateSnapshotTrust(snapshot) } : undefined;
  useEffect(() => {
    if (!snapshot) return;
    return subscribeContextExpiry(snapshot, () => setClockTick((tick) => tick + 1));
  }, [snapshot]);
  const domains = evidence?.snapshot.domains ?? [];
  const current =
    evidence?.trust.domains.filter(
      (domain) => domain.coverage === "met" && domain.quality === "current"
    ).length ?? 0;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <EvidenceLinks />
        <RefreshEvidence refresh={() => void read.mutate()} pending={read.isValidating} />
      </div>
      <EvidenceStatus error={read.error} loading={read.isLoading} />
      {evidence ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric
              label="Context domains"
              value={`${current} / ${domains.length}`}
              detail="Covered and current according to owner evidence"
            />
            <Metric
              label="Coverage gaps"
              value={domains.filter((domain) => domain.coverage !== "covered").length}
              detail="Unmet or unresolved source coverage"
            />
            <Metric
              label="Freshness"
              value={label(evidence.trust.quality)}
              detail={
                evidence.trust.snapshot.expired
                  ? "The snapshot has expired"
                  : `Snapshot expires ${evidence.snapshot.expiresAt}`
              }
            />
          </div>
          {!evidence.trust.usableForDecisions ? (
            <Banner variant="warning" title="Context needs attention">
              {evidence.trust.reasons.join(" ") ||
                "Review domain coverage and freshness before relying on this context."}{" "}
              Use activation runs to inspect source and hydration evidence.
            </Banner>
          ) : null}
          <Panel
            title="Business context domains"
            description={`Owner evidence for workspace ${workspaceId}. Coverage and freshness are evaluated separately.`}
            actions={
              <Button
                variant="outline"
                size="sm"
                aria-pressed={gapsOnly}
                onClick={() => setGapsOnly(!gapsOnly)}
              >
                {gapsOnly ? "Show all domains" : "Show gaps only"}
              </Button>
            }
          >
            {domains.length ? (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {domains.map((domain, index) => {
                  const trust = evidence.trust.domains[index];
                  const ready = trust?.coverage === "met" && trust.quality === "current";
                  if (gapsOnly && ready) return null;
                  return (
                    <article key={domain.domain} className={consoleRecordClass}>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className={`${consoleRecordTitleClass} capitalize`}>{label(domain.domain)}</h3>
                        <StatusPill tone={ready ? "success" : "warning"}>
                          {domain.coverage === "covered"
                            ? (trust?.quality ?? "unknown")
                            : domain.coverage}
                        </StatusPill>
                      </div>
                      <dl className="mt-3 space-y-2 text-sm leading-6">
                        <div className="flex justify-between gap-3">
                          <dt className={consoleFieldLabelClass}>Coverage</dt>
                          <dd>{domain.coverage}</dd>
                        </div>
                        <div>
                          <dt className={consoleFieldLabelClass}>Source reported</dt>
                          <dd className={consoleFactValueClass}>
                            {domain.freshness.ownerReportedAt ?? "Not reported"}
                          </dd>
                        </div>
                        <div>
                          <dt className={consoleFieldLabelClass}>Valid until</dt>
                          <dd className={consoleFactValueClass}>{domain.expiresAt ?? "Not reported"}</dd>
                        </div>
                      </dl>
                      {domain.reasons.length ? (
                        <ul className="mt-3 space-y-1 text-sm leading-6 text-muted-foreground">
                          {domain.reasons.map((reason) => (
                            <li key={reason}>{label(reason)}</li>
                          ))}
                        </ul>
                      ) : null}
                      <details className="mt-3 text-sm leading-6">
                        <summary className="cursor-pointer text-primary">Inspect evidence</summary>
                        <dl className="mt-2 space-y-2 break-all">
                          <div>
                            <dt className={consoleFieldLabelClass}>Context hash</dt>
                            <dd className={domain.contextHash ? consoleFactMonoClass : consoleFactValueClass}>{domain.contextHash ?? "None"}</dd>
                          </div>
                          <div>
                            <dt className={consoleFieldLabelClass}>Owner confidence</dt>
                            <dd className={consoleFactValueClass}>
                              {domain.coverage === "covered"
                                ? `${Math.round(domain.confidence * 100)}%`
                                : "No score — coverage not established"}
                            </dd>
                          </div>
                          <div>
                            <dt className={consoleFieldLabelClass}>Evaluated</dt>
                            <dd className={consoleFactValueClass}>{domain.freshness.evaluatedAt}</dd>
                          </div>
                        </dl>
                      </details>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">
                The owner has not reported any context domains. Open activation runs to inspect the
                source and hydration steps.
              </p>
            )}
            {gapsOnly && domains.length > 0 && current === domains.length ? (
              <p className="text-sm leading-6">No coverage or freshness gaps in this snapshot.</p>
            ) : null}
          </Panel>
          <Panel
            title="Snapshot provenance"
            description="A rebuildable view of canonical state. Memory and retrieved content do not become canonical facts here."
          >
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className={consoleFieldLabelClass}>Snapshot</dt>
                <dd className={consoleFactMonoClass}>{evidence.snapshot.snapshotId}</dd>
              </div>
              <div>
                <dt className={consoleFieldLabelClass}>State version</dt>
                <dd className={consoleFactValueClass}>{evidence.snapshot.stateVersion}</dd>
              </div>
              <div>
                <dt className={consoleFieldLabelClass}>Composed</dt>
                <dd className={consoleFactValueClass}>{evidence.snapshot.generatedAt}</dd>
              </div>
              <div>
                <dt className={consoleFieldLabelClass}>Context hash</dt>
                <dd className={consoleFactMonoClass}>{evidence.snapshot.contextHash}</dd>
              </div>
            </dl>
          </Panel>
        </>
      ) : null}
      {!evidence && !read.isLoading ? (
        <Panel
          title="Connect context to this workspace"
          description="Context arrives through authorized connections and verified activation runs."
        >
          <ol className="list-inside list-decimal space-y-2 text-sm leading-6 text-muted-foreground">
            <li>
              <Button asChild variant="link" className="h-auto px-0">
                <Link href="/integrate">Review your available connections in Integration Manager.</Link>
              </Button>
            </li>
            <li>
              <Button asChild variant="link" className="h-auto px-0">
                <Link href="/integrate/activate">Open an activation run</Link>
              </Button>{" "}
              to inspect hydration and coverage.
            </li>
            <li>
              Return here to review domain evidence, then continue in{" "}
              <Button asChild variant="link" className="h-auto px-0">
                <Link href={TWIN_HOME_ROUTE}>Twin</Link>
              </Button>
              .
            </li>
          </ol>
        </Panel>
      ) : null}
    </div>
  );
}
