/**
 * NeonContinuityRunStageAdvancer Tests — G-20
 *
 * Verifies the Neon-backed runtime adapter for the ContinuityRunStageAdvancer
 * seam: it resolves the linked ContinuityRun id from the handoff package (D1)
 * and appends a stage to spine.continuity_runs (Neon), mirroring the pipeline's
 * ContinuityRunCanonicalWriter.appendStage shape.
 */

import { describe, it, expect } from "vitest";
import { NeonContinuityRunStageAdvancer } from "./continuity-run-advancer";

function makeNeonSql() {
  const queries: string[] = [];
  const handler = (strings: TemplateStringsArray, ..._values: unknown[]) => {
    queries.push(strings.join("?").replace(/\s+/g, " ").trim());
    return Promise.resolve([] as any[]);
  };
  (handler as any).queries = queries;
  return handler as any;
}

function makeMockD1(row: Record<string, unknown> | null) {
  return {
    prepare(_sql: string) {
      return {
        bind(..._args: unknown[]) {
          return { first: async () => row };
        },
      };
    },
  } as unknown as D1Database;
}

describe("NeonContinuityRunStageAdvancer", () => {
  it("resolves runId from continuity_run_id", async () => {
    const advancer = new NeonContinuityRunStageAdvancer(
      makeNeonSql(),
      makeMockD1({ package_id: "pkg-1", continuity_run_id: "run-1" })
    );
    expect(await advancer.resolveRunId("pkg-1")).toBe("run-1");
  });

  it("falls back to run_id when continuity_run_id is absent", async () => {
    const advancer = new NeonContinuityRunStageAdvancer(
      makeNeonSql(),
      makeMockD1({ package_id: "pkg-1", run_id: "run-2" })
    );
    expect(await advancer.resolveRunId("pkg-1")).toBe("run-2");
  });

  it("returns undefined when the package has no linked run", async () => {
    const advancer = new NeonContinuityRunStageAdvancer(
      makeNeonSql(),
      makeMockD1({ package_id: "pkg-1" })
    );
    expect(await advancer.resolveRunId("pkg-1")).toBeUndefined();
  });

  it("returns undefined when the package is missing", async () => {
    const advancer = new NeonContinuityRunStageAdvancer(makeNeonSql(), makeMockD1(null));
    expect(await advancer.resolveRunId("pkg-x")).toBeUndefined();
  });

  it("appends a stage to spine.continuity_runs", async () => {
    const sql = makeNeonSql();
    const advancer = new NeonContinuityRunStageAdvancer(sql, makeMockD1(null));

    await advancer.appendStage("run-1", "execution", "hermes", "EXECUTING", { a: 1 });

    const q = sql.queries.find((s: string) => s.includes("spine.continuity_runs"));
    expect(q).toBeDefined();
    expect(q).toContain("UPDATE spine.continuity_runs");
    expect(q).toContain("stage_history = stage_history ||");
    expect(q).toContain("WHERE run_id =");
  });
});
