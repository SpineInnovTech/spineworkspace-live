import { describe, expect, it } from "vitest";

import { evaluateContextTrust, readSnapshotReport } from "./context-trust";

const NOW = new Date("2026-11-05T12:00:00.000Z");

describe("context trust: coverage is not quality", () => {
  it("reports unmet coverage with zero confidence and no usable score", () => {
    const trust = evaluateContextTrust({ contextAvailable: false }, NOW);
    expect(trust.coverage).toBe("unmet");
    expect(trust.confidence).toBe(0);
    expect(trust.verdict).toBe("Unmet");
    expect(trust.usableForDecisions).toBe(false);
  });

  it("never reports a covered but stale domain as current", () => {
    const trust = evaluateContextTrust(
      {
        contextAvailable: true,
        freshnessAt: "2026-10-01T00:00:00.000Z",
        domains: [
          { domain: "commercial", coverage: "met", quality: "stale" },
          { domain: "support", coverage: "met", quality: "current" },
        ],
      },
      NOW
    );
    expect(trust.coverage).toBe("met");
    expect(trust.quality).toBe("stale");
    expect(trust.verdict).toBe("Stale");
    expect(trust.usableForDecisions).toBe(false);
  });

  it("does not claim current freshness without a freshness timestamp", () => {
    const trust = evaluateContextTrust({ contextAvailable: true, freshness: "current" }, NOW);
    expect(trust.quality).toBe("unknown");
    expect(trust.usableForDecisions).toBe(false);
  });

  it("does not treat unknown freshness as usable when context is available", () => {
    const trust = evaluateContextTrust({ contextAvailable: true, freshness: "unknown" }, NOW);
    expect(trust.usableForDecisions).toBe(false);
    expect(trust.state).toBe("unverified");
  });

  it("leaves coverage unresolved when only availability is reported", () => {
    const trust = evaluateContextTrust(
      { contextAvailable: true, freshness: "current", freshnessAt: "2026-11-05T11:00:00.000Z" },
      NOW
    );
    expect(trust.coverage).toBe("unresolved");
    expect(trust.usableForDecisions).toBe(false);
    expect(trust.verdict).toBe("Unverified");
  });

  it("marks an expired snapshot stale even when it claims current", () => {
    const trust = evaluateContextTrust(
      {
        contextAvailable: true,
        freshness: "current",
        freshnessAt: "2026-11-05T10:00:00.000Z",
        expiresAt: "2026-11-05T11:00:00.000Z",
        domains: [{ domain: "commercial", coverage: "met", quality: "current" }],
      },
      NOW
    );
    expect(trust.snapshot.expired).toBe(true);
    expect(trust.quality).toBe("stale");
    expect(trust.usableForDecisions).toBe(false);
  });

  it("is usable only when coverage is met and quality is current and unexpired", () => {
    const trust = evaluateContextTrust(
      {
        contextAvailable: true,
        freshnessAt: "2026-11-05T11:30:00.000Z",
        expiresAt: "2026-11-05T13:00:00.000Z",
        contextHash: "sha256:abc",
        confidence: 0.82,
        domains: [
          { domain: "commercial", coverage: "met", quality: "current" },
          { domain: "support", coverage: "met", quality: "current" },
        ],
      },
      NOW
    );
    expect(trust.usableForDecisions).toBe(true);
    expect(trust.state).toBe("ready");
    expect(trust.snapshot.contextHash).toBe("sha256:abc");
    expect(trust.confidence).toBe(0.82);
  });

  it("rolls partially met domains up to partial and never to met", () => {
    const trust = evaluateContextTrust(
      {
        contextAvailable: true,
        freshnessAt: "2026-11-05T11:30:00.000Z",
        domains: [
          { domain: "commercial", coverage: "met", quality: "current" },
          { domain: "support", coverage: "unmet", quality: "unknown" },
        ],
      },
      NOW
    );
    expect(trust.coverage).toBe("partially_met");
    expect(trust.usableForDecisions).toBe(false);
  });

  it("does not invent a confidence value", () => {
    const trust = evaluateContextTrust(
      { contextAvailable: true, freshnessAt: "2026-11-05T11:30:00.000Z" },
      NOW
    );
    expect(trust.confidence).toBeNull();
    expect(trust.confidenceLabel).toBe("Not reported");
  });
});

describe("snapshot report parsing", () => {
  it("reads snapshot column names and falls back to lastHydratedAt", () => {
    const report = readSnapshotReport({
      contextAvailable: true,
      context_hash: "h1",
      freshness_at: "2026-11-05T11:00:00.000Z",
      expires_at: "2026-11-05T13:00:00.000Z",
      coverage_jsonb: [{ domain: "commercial", coverage: "met", quality: "current" }],
    });
    expect(report.contextHash).toBe("h1");
    expect(report.freshnessAt).toBe("2026-11-05T11:00:00.000Z");
    expect(report.expiresAt).toBe("2026-11-05T13:00:00.000Z");
    expect(report.domains).toHaveLength(1);

    const fallback = readSnapshotReport({ contextAvailable: true, lastHydratedAt: "2026-11-01T00:00:00.000Z" });
    expect(fallback.freshnessAt).toBe("2026-11-01T00:00:00.000Z");
  });

  it("downgrades unrecognised coverage or quality values instead of trusting them", () => {
    const report = readSnapshotReport({
      contextAvailable: true,
      coverage: [{ domain: "commercial", coverage: "excellent", quality: "great" }],
    });
    expect(report.domains?.[0]).toMatchObject({ coverage: "unresolved", quality: "unknown" });
  });

  it("ignores out-of-range confidence", () => {
    expect(readSnapshotReport({ contextAvailable: true, confidence: 4 }).confidence).toBeUndefined();
  });
});
