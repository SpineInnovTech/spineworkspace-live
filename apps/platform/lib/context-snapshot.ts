import {
  domainDisplayState,
  validateProjectionSnapshotResponse,
  type DomainProjection,
  type ProjectionSnapshotResponse,
} from "@spineworkspace/projection-contracts";
import { evaluateContextTrust, type ContextTrust } from "./server/board/context-trust";

export interface ContextEvidence {
  snapshot: ProjectionSnapshotResponse;
  trust: ContextTrust;
}

const record = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
const text = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;
const instant = (value: unknown): value is string =>
  text(value) && Number.isFinite(Date.parse(value));
const nullableInstant = (value: unknown) => value === null || instant(value);

function isDomain(value: unknown): value is DomainProjection {
  const domain = record(value);
  const freshness = record(domain?.freshness);
  return Boolean(
    domain &&
    freshness &&
    text(domain.domain) &&
    ["covered", "unmet", "unknown"].includes(String(domain.coverage)) &&
    ["current", "stale", "unknown"].includes(String(freshness.state)) &&
    nullableInstant(freshness.ownerReportedAt) &&
    instant(freshness.evaluatedAt) &&
    (freshness.windowMs === null ||
      (typeof freshness.windowMs === "number" &&
        Number.isFinite(freshness.windowMs) &&
        freshness.windowMs > 0)) &&
    nullableInstant(domain.expiresAt) &&
    (domain.contextHash === null || text(domain.contextHash)) &&
    typeof domain.confidence === "number" &&
    Number.isFinite(domain.confidence) &&
    (domain.score === null ||
      (typeof domain.score === "number" && Number.isFinite(domain.score))) &&
    Array.isArray(domain.reasons) &&
    domain.reasons.every(text)
  );
}

/** Only the scoped, versioned owner snapshot is evidence. Legacy continuity labels are ignored. */
export function readContextEvidence(
  value: unknown,
  scope: { tenantId: string; workspaceId: string },
  now = new Date()
): ContextEvidence | null {
  const envelope = record(value);
  const data = record(envelope?.data);
  const candidate = record(data?.projectionSnapshot);
  if (
    !envelope ||
    envelope.tenantId !== scope.tenantId ||
    envelope.workspaceId !== scope.workspaceId ||
    !candidate ||
    candidate.tenantId !== scope.tenantId ||
    candidate.workspaceId !== scope.workspaceId ||
    candidate.contractVersion !== "projection-snapshot.v1" ||
    ![
      candidate.snapshotId,
      candidate.projectionVersion,
      candidate.stateVersion,
      candidate.contextHash,
      candidate.traceId,
    ].every(text) ||
    !instant(candidate.generatedAt) ||
    !instant(candidate.expiresAt) ||
    !Array.isArray(candidate.domains) ||
    !candidate.domains.every(isDomain)
  )
    return null;
  const parsed = candidate as unknown as ProjectionSnapshotResponse;
  const snapshot: ProjectionSnapshotResponse = {
    contractVersion: parsed.contractVersion,
    snapshotId: parsed.snapshotId,
    projectionVersion: parsed.projectionVersion,
    stateVersion: parsed.stateVersion,
    tenantId: parsed.tenantId,
    workspaceId: parsed.workspaceId,
    generatedAt: parsed.generatedAt,
    expiresAt: parsed.expiresAt,
    contextHash: parsed.contextHash,
    traceId: parsed.traceId,
    domains: parsed.domains.map((domain) => ({
      domain: domain.domain,
      coverage: domain.coverage,
      freshness: {
        state: domain.freshness.state,
        ownerReportedAt: domain.freshness.ownerReportedAt,
        evaluatedAt: domain.freshness.evaluatedAt,
        windowMs: domain.freshness.windowMs,
      },
      contextHash: domain.contextHash,
      expiresAt: domain.expiresAt,
      confidence: domain.confidence,
      score: domain.score,
      reasons: domain.reasons,
    })),
  };
  if (validateProjectionSnapshotResponse(snapshot).length) return null;
  if (
    snapshot.domains.some(
      (domain) =>
        domain.freshness.state === "current" &&
        domain.freshness.ownerReportedAt &&
        Date.parse(domain.freshness.ownerReportedAt) > now.getTime() + 5 * 60_000
    )
  )
    return null;

  return { snapshot, trust: evaluateSnapshotTrust(snapshot, now) };
}

/** Recheck only time-dependent quality; source coverage and freshness are never upgraded. */
export function evaluateSnapshotTrust(
  snapshot: ProjectionSnapshotResponse,
  now = new Date()
): ContextTrust {
  const expired = Date.parse(snapshot.expiresAt) <= now.getTime();
  const domains = snapshot.domains.map((domain) => {
    const display = domainDisplayState(domain, now);
    return {
      domain: domain.domain,
      coverage:
        domain.coverage === "covered"
          ? ("met" as const)
          : domain.coverage === "unmet"
            ? ("unmet" as const)
            : ("unresolved" as const),
      quality:
        expired && domain.coverage === "covered"
          ? ("stale" as const)
          : display === "current"
            ? ("current" as const)
            : display === "stale"
              ? ("stale" as const)
              : ("unknown" as const),
      message: domain.reasons.map((reason) => reason.replaceAll("_", " ")).join("; ") || undefined,
    };
  });
  const ownerTimes = snapshot.domains
    .flatMap((domain) =>
      domain.freshness.ownerReportedAt ? [domain.freshness.ownerReportedAt] : []
    )
    .sort((left, right) => Date.parse(left) - Date.parse(right));
  return evaluateContextTrust(
    {
      contextAvailable: domains.length > 0,
      domains,
      freshnessAt: ownerTimes[0],
      expiresAt: snapshot.expiresAt,
      contextHash: snapshot.contextHash,
    },
    now
  );
}

/** Next instant a displayed verdict can worsen without another owner response. */
export function nextContextExpiry(
  snapshot: ProjectionSnapshotResponse,
  now: number
): number | null {
  const deadlines = [Date.parse(snapshot.expiresAt)];
  for (const domain of snapshot.domains) {
    if (domain.coverage !== "covered" || domain.freshness.state !== "current") continue;
    if (domain.expiresAt) deadlines.push(Date.parse(domain.expiresAt));
    if (domain.freshness.ownerReportedAt && domain.freshness.windowMs) {
      deadlines.push(Date.parse(domain.freshness.ownerReportedAt) + domain.freshness.windowMs);
    }
  }
  const future = deadlines.filter((deadline) => Number.isFinite(deadline) && deadline > now);
  return future.length ? Math.min(...future) : null;
}

/** The view ages locally even when no refresh or focus event arrives. */
export function subscribeContextExpiry(
  snapshot: ProjectionSnapshotResponse,
  onExpiry: () => void
): () => void {
  let cancelled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  function schedule() {
    const now = Date.now();
    const deadline = nextContextExpiry(snapshot, now);
    if (cancelled || deadline === null) return;
    timer = setTimeout(
      () => {
        if (cancelled) return;
        onExpiry();
        schedule();
      },
      Math.min(deadline - now + 1, 2_147_483_647)
    );
  }
  schedule();
  return () => {
    cancelled = true;
    clearTimeout(timer);
  };
}
