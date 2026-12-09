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
  EvidenceReadError,
  EvidenceReadRecovery,
  EvidenceStatus,
  isBlockedEvidenceRead,
  label,
  useConsoleEvidence,
} from "./evidence-client";

export function ContextPanel({ scope, workspaceId }: { scope: string; workspaceId: string }) {
  const read = useConsoleEvidence<ContextEvidence>(scope, "context");
  const status = read.error instanceof EvidenceReadError ? read.error.status : undefined;
  const blocked = isBlockedEvidenceRead(status);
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
  const gaps = domains.length - current;
  return (
    <div className="space-y-5">
      <Panel
        title="Coverage and freshness"
        description="Workspace evidence distinguishes missing coverage from evidence that is out of date."
        className="border-t-4 border-t-primary"
        actions={!blocked ? (
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            disabled={read.isValidating}
            onClick={() => void read.mutate().catch(() => undefined)}
          >
            {read.isValidating ? "Reading coverage…" : read.error ? "Retry coverage read" : "Refresh coverage"}
          </Button>
        ) : undefined}
      >
        {blocked ? <EvidenceReadRecovery status={status} route="/context" /> : <EvidenceStatus error={read.error} loading={read.isLoading} />}
        {evidence ? (
          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="border-s border-border ps-3">
              <dt className="text-sm font-semibold">Current domains</dt>
              <dd className="mt-1 font-mono text-lg tabular-nums">{current} / {domains.length}</dd>
              <dd className="text-sm text-muted-foreground">Covered and current</dd>
            </div>
            <div className="border-s border-border ps-3">
              <dt className="text-sm font-semibold">Domains needing attention</dt>
              <dd className="mt-1 font-mono text-lg tabular-nums">{gaps}</dd>
              <dd className="text-sm text-muted-foreground">Missing, unresolved, or not current</dd>
            </div>
            <div className="min-w-0 border-s border-border ps-3">
              <dt className="text-sm font-semibold">Snapshot validity</dt>
              <dd className="mt-1 text-lg capitalize">{label(evidence.trust.quality)}</dd>
              <dd className="break-words text-sm text-muted-foreground">
                {evidence.trust.snapshot.expired ? "Snapshot expired" : <>Expires <time dateTime={evidence.snapshot.expiresAt}>{evidence.snapshot.expiresAt}</time></>}
              </dd>
            </div>
          </dl>
        ) : !read.isLoading && !blocked ? (
          <div className="space-y-3">
            {!read.error ? <p className="text-sm leading-6 text-muted-foreground">No coverage snapshot has been reported for this workspace.</p> : null}
            <Button asChild variant="outline" className="min-h-11">
              <Link href="/integrate">Review connected sources</Link>
            </Button>
          </div>
        ) : null}
      </Panel>
      {evidence ? (
        <>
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
                          <summary className="min-h-7 cursor-pointer text-link underline-offset-4 hover:underline">Inspect evidence</summary>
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
      {!evidence && !read.isLoading && !blocked ? (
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
