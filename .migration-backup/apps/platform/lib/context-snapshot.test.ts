import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildProjectionSnapshotResponse,
  evaluateDomainProjection,
} from "@spineworkspace/projection-contracts";
import {
  evaluateSnapshotTrust,
  nextContextExpiry,
  readContextEvidence,
  subscribeContextExpiry,
} from "./context-snapshot";

const now = new Date("2026-11-09T10:00:00Z");
const scope = { tenantId: "tenant-fixture", workspaceId: "workspace-fixture" };
function envelope() {
  const snapshot = buildProjectionSnapshotResponse({
    ...scope,
    snapshotId: "snapshot-fixture",
    traceId: "trace-fixture",
    projectionVersion: "1",
    stateVersion: "1",
    now,
    domains: [
      evaluateDomainProjection(
        {
          domain: "customer",
          covered: true,
          contextHash: "customer-hash",
          ownerReportedAt: "2026-11-09T09:59:00Z",
          expiresAt: "2026-11-09T10:05:00Z",
          confidence: 0.8,
        },
        now
      ),
    ],
  });
  return {
    ...scope,
    data: { continuity: { contextAvailable: false }, projectionSnapshot: snapshot },
  };
}

describe("authoritative context snapshot adapter", () => {
  it("uses the versioned snapshot even when legacy continuity contradicts it", () => {
    const result = readContextEvidence(envelope(), scope, now);
    expect(result?.trust).toMatchObject({
      coverage: "met",
      quality: "current",
      usableForDecisions: true,
      confidence: null,
    });
    expect(result?.trust.snapshot.freshnessAt).toBe("2026-11-09T09:59:00Z");
  });
  it("never treats legacy availability alone as evidence", () => {
    expect(
      readContextEvidence(
        { ...scope, data: { continuity: { contextAvailable: true, freshness: "current" } } },
        scope,
        now
      )
    ).toBeNull();
  });
  it.each(["tenantId", "workspaceId"] as const)(
    "rejects a foreign %s in either envelope",
    (field) => {
      const outer = envelope();
      outer[field] = "foreign";
      expect(readContextEvidence(outer, scope, now)).toBeNull();
      const inner = envelope();
      inner.data.projectionSnapshot[field] = "foreign";
      expect(readContextEvidence(inner, scope, now)).toBeNull();
    }
  );
  it.each([
    { contractVersion: "projection-snapshot.v2" },
    { domains: null },
    { domains: [{}] },
    { generatedAt: "not-a-date" },
    { expiresAt: "never" },
    { contextHash: "" },
  ])("rejects incomplete owner responses without throwing: %j", (invalid) => {
    const value = envelope();
    Object.assign(value.data.projectionSnapshot, invalid);
    expect(readContextEvidence(value, scope, now)).toBeNull();
  });
  it("rejects duplicate domain evidence", () => {
    const value = envelope();
    value.data.projectionSnapshot.domains.push(value.data.projectionSnapshot.domains[0]);
    expect(readContextEvidence(value, scope, now)).toBeNull();
  });
  it("preserves covered but unknown freshness and never uses composition time", () => {
    const value = envelope();
    value.data.projectionSnapshot.domains = [
      evaluateDomainProjection({ domain: "customer", covered: true, contextHash: "h" }, now),
    ];
    const result = readContextEvidence(value, scope, now);
    expect(result?.trust).toMatchObject({
      coverage: "met",
      quality: "unknown",
      usableForDecisions: false,
    });
    expect(result?.trust.snapshot.freshnessAt).toBeNull();
  });
  it("keeps mixed coverage and expired snapshots unusable", () => {
    const value = envelope();
    value.data.projectionSnapshot.domains.push(
      evaluateDomainProjection({ domain: "support", covered: false }, now)
    );
    expect(readContextEvidence(value, scope, now)?.trust.coverage).toBe("partially_met");
    value.data.projectionSnapshot.expiresAt = "2026-11-09T09:59:59Z";
    const result = readContextEvidence(value, scope, now);
    expect(result?.trust).toMatchObject({ quality: "stale", usableForDecisions: false });
    expect(result?.trust.domains[0].quality).toBe("stale");
  });
  it("rejects a fabricated current timestamp in the future", () => {
    const value = envelope();
    value.data.projectionSnapshot.domains[0].freshness.ownerReportedAt = "2026-11-10T00:00:00Z";
    expect(readContextEvidence(value, scope, now)).toBeNull();
  });
  it("forwards only public snapshot fields", () => {
    const value = envelope();
    Object.assign(value.data.projectionSnapshot, { credential: "private" });
    Object.assign(value.data.projectionSnapshot.domains[0], { providerMetadata: "private" });
    const result = readContextEvidence(value, scope, now);
    expect(JSON.stringify(result)).not.toContain("private");
  });
});

describe("context freshness while the view stays open", () => {
  afterEach(() => vi.useRealTimers());
  it("downgrades at each future domain deadline without another owner read and stops after expiry", () => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    const snapshot = envelope().data.projectionSnapshot;
    snapshot.expiresAt = "2026-11-09T10:03:00Z";
    snapshot.domains[0].expiresAt = "2026-11-09T10:01:00Z";
    snapshot.domains.push(
      evaluateDomainProjection(
        {
          domain: "support",
          covered: true,
          contextHash: "support-hash",
          ownerReportedAt: "2026-11-09T09:59:00Z",
          expiresAt: "2026-11-09T10:02:00Z",
        },
        now
      )
    );
    const verdicts: string[][] = [];
    const stop = subscribeContextExpiry(snapshot, () =>
      verdicts.push(evaluateSnapshotTrust(snapshot).domains.map((domain) => domain.quality))
    );
    vi.advanceTimersByTime(60_001);
    expect(verdicts).toEqual([["stale", "current"]]);
    vi.advanceTimersByTime(60_000);
    expect(verdicts.at(-1)).toEqual(["stale", "stale"]);
    vi.advanceTimersByTime(60_000);
    expect(vi.getTimerCount()).toBe(0);
    expect(evaluateSnapshotTrust(snapshot).usableForDecisions).toBe(false);
    stop();
  });
  it("skips expired deadlines, respects owner windows, and cancels on unmount or scope change", () => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    const snapshot = envelope().data.projectionSnapshot;
    snapshot.expiresAt = "2026-11-09T09:59:00Z";
    snapshot.domains[0].freshness.windowMs = 120_000;
    expect(nextContextExpiry(snapshot, now.getTime())).toBe(Date.parse("2026-11-09T10:01:00Z"));
    const callback = vi.fn();
    const stop = subscribeContextExpiry(snapshot, callback);
    stop();
    vi.advanceTimersByTime(600_000);
    expect(callback).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
