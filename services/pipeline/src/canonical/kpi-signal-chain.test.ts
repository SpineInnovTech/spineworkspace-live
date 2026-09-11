/**
 * KPI → Signal Auto-Generation Chain Integration Test — G-19
 *
 * Asserts that writing a breaching first-class KPI auto-generates a Signal via
 * SignalCanonicalWriter and records the KPI → Signal link (chain_state
 * 'signal_created') via KPISignalChainWriter, and that Signal generation is
 * non-fatal to the KPI write. Uses a mocked Neon SQL tagged-template function
 * following kpi-signal-writer.test.ts.
 */

import { describe, it, expect } from "vitest";
import {
  KPICanonicalWriter,
  SignalCanonicalWriter,
  KPISignalChainWriter,
  type CanonicalKPIRecord,
} from "./kpi-signal-writer";
import { ingestKpiMetric } from "./kpi-ingestion";

interface RecordedCall {
  sql: string;
  values: unknown[];
}

/**
 * Build a mocked Neon SQL tagged-template function that records the combined
 * SQL text (with values interleaved as placeholders) of every call.
 */
function makeRecordingNeonSql(opts?: { failOn?: RegExp }) {
  const calls: RecordedCall[] = [];
  const handler = (strings: TemplateStringsArray, ...values: unknown[]) => {
    const sql = strings.join("?");
    if (opts?.failOn && opts.failOn.test(sql)) {
      throw new Error("simulated failure");
    }
    calls.push({ sql, values });
    return Promise.resolve([] as any[]);
  };
  return { sql: handler as any, calls };
}

function breachingKPI(overrides?: Partial<CanonicalKPIRecord>): CanonicalKPIRecord {
  return {
    kpi_id: "kpi-nrr-breach",
    tenant_id: "tenant-abc",
    domain: "CustomerSuccess",
    metric_name: "Net Revenue Retention",
    metric_key: "nrr",
    value: 95, // below critical_threshold of 100
    unit: "%",
    target_value: 110,
    warning_threshold: 105,
    critical_threshold: 100,
    previous_value: 108,
    direction: "higher_is_better",
    trend: "down",
    period: "monthly",
    entity_type: "Account",
    entity_id: "acct-001",
    ...overrides,
  };
}

describe("KPI → Signal auto-generation chain", () => {
  it("writes KPI, auto-generates Signal, and creates a kpi_signal_links row (signal_created)", async () => {
    const { sql, calls } = makeRecordingNeonSql();
    const signalWriter = new SignalCanonicalWriter(sql);
    const chainWriter = new KPISignalChainWriter(sql);
    const kpiWriter = new KPICanonicalWriter(sql, undefined, { signalWriter, chainWriter });

    const result = await kpiWriter.write(breachingKPI());

    expect(result.success).toBe(true);
    expect(result.neon_written).toBe(true);
    expect(result.auto_signal_id).toBe("sig-kpi-nrr-breach-monthly");
    expect(result.chain_linked).toBe(true);

    const kpiInsert = calls.find((c) => c.sql.includes("INSERT INTO spine.kpi_records"));
    const signalInsert = calls.find((c) => c.sql.includes("INSERT INTO spine.signal_records"));
    const linkInsert = calls.find((c) => c.sql.includes("INSERT INTO spine.kpi_signal_links"));

    expect(kpiInsert).toBeDefined();
    expect(signalInsert).toBeDefined();
    expect(linkInsert).toBeDefined();
    // chain_state 'signal_created' is baked into the link INSERT
    expect(linkInsert!.sql).toContain("'signal_created'");
    // link carries the source KPI + auto-generated Signal ids
    expect(linkInsert!.values).toContain("kpi-nrr-breach");
    expect(linkInsert!.values).toContain("sig-kpi-nrr-breach-monthly");
  });

  it("does NOT generate a Signal for a healthy KPI", async () => {
    const { sql, calls } = makeRecordingNeonSql();
    const signalWriter = new SignalCanonicalWriter(sql);
    const chainWriter = new KPISignalChainWriter(sql);
    const kpiWriter = new KPICanonicalWriter(sql, undefined, { signalWriter, chainWriter });

    const result = await kpiWriter.write(
      breachingKPI({ kpi_id: "kpi-healthy", value: 112, trend: "up" })
    );

    expect(result.success).toBe(true);
    expect(result.auto_signal_id).toBeUndefined();
    expect(calls.find((c) => c.sql.includes("INSERT INTO spine.signal_records"))).toBeUndefined();
    expect(calls.find((c) => c.sql.includes("INSERT INTO spine.kpi_signal_links"))).toBeUndefined();
  });

  it("keeps Signal generation NON-FATAL to the KPI write when the Signal write fails", async () => {
    // Fail only the signal_records insert; the kpi_records insert must succeed.
    const { sql } = makeRecordingNeonSql({ failOn: /INSERT INTO spine\.signal_records/ });
    const signalWriter = new SignalCanonicalWriter(sql);
    const chainWriter = new KPISignalChainWriter(sql);
    const kpiWriter = new KPICanonicalWriter(sql, undefined, { signalWriter, chainWriter });

    const result = await kpiWriter.write(breachingKPI());

    // KPI write still succeeds despite the Signal failure.
    expect(result.success).toBe(true);
    expect(result.neon_written).toBe(true);
    expect(result.auto_signal_id).toBeUndefined();
    expect(result.chain_linked).toBeFalsy();
  });

  it("ingestKpiMetric routes a computed metric through the chain end-to-end", async () => {
    const { sql, calls } = makeRecordingNeonSql();
    const result = await ingestKpiMetric(sql, {
      tenant_id: "tenant-abc",
      domain: "Executive",
      metric_name: "Cash Runway",
      metric_key: "runway",
      value: 4,
      unit: "months",
      target_value: 18,
      warning_threshold: 9,
      critical_threshold: 6,
      direction: "higher_is_better",
      trend: "down",
      period: "realtime",
    });

    expect(result.success).toBe(true);
    expect(result.auto_signal_id).toBeDefined();
    expect(result.chain_linked).toBe(true);
    expect(calls.find((c) => c.sql.includes("INSERT INTO spine.kpi_records"))).toBeDefined();
    expect(calls.find((c) => c.sql.includes("INSERT INTO spine.signal_records"))).toBeDefined();
    expect(calls.find((c) => c.sql.includes("INSERT INTO spine.kpi_signal_links"))).toBeDefined();
  });
});
