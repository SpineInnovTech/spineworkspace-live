/**
 * Handoff State Machine — ContinuityRun stage transition tests (G-20)
 *
 * Verifies that a successful handoff transition ALSO advances the associated
 * ContinuityRun stage via the ContinuityRunStageAdvancer seam, best-effort and
 * non-fatal to the transition.
 */

import { describe, it, expect, vi } from "vitest";
import {
  transitionTo,
  HANDOFF_STATE_TO_CONTINUITY_STAGE,
  type ContinuityRunStageAdvancer,
} from "./state-machine";

/**
 * Minimal mock D1 that returns a fixed current state for the package lookup and
 * records batch writes. Mirrors the D1 shape state-machine.ts uses.
 */
function makeMockD1(currentState: string, packageExists = true) {
  const batches: unknown[][] = [];
  const db = {
    prepare(_sql: string) {
      return {
        bind(..._args: unknown[]) {
          return {
            first: async () => (packageExists ? { state: currentState } : null),
          };
        },
      };
    },
    async batch(stmts: unknown[]) {
      batches.push(stmts);
      return [];
    },
  };
  return { db: db as unknown as D1Database, batches };
}

function makeAdvancer(overrides?: Partial<ContinuityRunStageAdvancer>): {
  advancer: ContinuityRunStageAdvancer;
  appendStage: ReturnType<typeof vi.fn>;
  resolveRunId: ReturnType<typeof vi.fn>;
} {
  const resolveRunId = vi.fn(async (_packageId: string) => "run-acme-001");
  const appendStage = vi.fn(async () => {});
  return {
    advancer: { resolveRunId, appendStage, ...overrides },
    appendStage,
    resolveRunId,
  };
}

describe("transitionTo — ContinuityRun stage advance (G-20)", () => {
  it("advances the ContinuityRun stage on a successful transition", async () => {
    const { db } = makeMockD1("APPROVED");
    const { advancer, appendStage, resolveRunId } = makeAdvancer();

    const result = await transitionTo(db, "pkg-1", "EXECUTING", "hermes", "start", {
      continuityRun: advancer,
    });

    expect(result.success).toBe(true);
    expect(result.continuity_stage).toBe("execution");
    expect(resolveRunId).toHaveBeenCalledWith("pkg-1");
    expect(appendStage).toHaveBeenCalledTimes(1);
    expect(appendStage).toHaveBeenCalledWith(
      "run-acme-001",
      "execution",
      "hermes",
      "EXECUTING",
      expect.objectContaining({ package_id: "pkg-1", handoff_state: "EXECUTING" })
    );
  });

  it("maps each handoff target state to the documented ContinuityRun stage", () => {
    expect(HANDOFF_STATE_TO_CONTINUITY_STAGE.APPROVED).toBe("governance");
    expect(HANDOFF_STATE_TO_CONTINUITY_STAGE.EXECUTING).toBe("execution");
    expect(HANDOFF_STATE_TO_CONTINUITY_STAGE.AWAITING_OUTCOME).toBe("outcome");
    expect(HANDOFF_STATE_TO_CONTINUITY_STAGE.COMPLETED).toBe("verification");
    expect(HANDOFF_STATE_TO_CONTINUITY_STAGE.FAILED).toBe("reconciliation");
  });

  it("advances to 'verification' when a handoff completes", async () => {
    const { db } = makeMockD1("AWAITING_OUTCOME");
    const { advancer, appendStage } = makeAdvancer();

    const result = await transitionTo(db, "pkg-2", "COMPLETED", "outcome-svc", undefined, {
      continuityRun: advancer,
    });

    expect(result.success).toBe(true);
    expect(result.continuity_stage).toBe("verification");
    expect(appendStage).toHaveBeenCalledWith(
      "run-acme-001",
      "verification",
      "outcome-svc",
      "COMPLETED",
      expect.any(Object)
    );
  });

  it("skips the advance (no stage) when no run is linked", async () => {
    const { db } = makeMockD1("APPROVED");
    const { advancer, appendStage } = makeAdvancer({
      resolveRunId: vi.fn(async () => undefined),
    });

    const result = await transitionTo(db, "pkg-3", "EXECUTING", "hermes", undefined, {
      continuityRun: advancer,
    });

    expect(result.success).toBe(true);
    expect(result.continuity_stage).toBeUndefined();
    expect(appendStage).not.toHaveBeenCalled();
  });

  it("does not advance for CANCELLED (no mapped stage)", async () => {
    const { db } = makeMockD1("APPROVED");
    const { advancer, appendStage } = makeAdvancer();

    const result = await transitionTo(db, "pkg-4", "CANCELLED", "admin", undefined, {
      continuityRun: advancer,
    });

    expect(result.success).toBe(true);
    expect(result.continuity_stage).toBeUndefined();
    expect(appendStage).not.toHaveBeenCalled();
  });

  it("is non-fatal: a ContinuityRun failure never fails the handoff transition", async () => {
    const { db } = makeMockD1("APPROVED");
    const { advancer } = makeAdvancer({
      appendStage: vi.fn(async () => {
        throw new Error("neon down");
      }),
    });

    const result = await transitionTo(db, "pkg-5", "EXECUTING", "hermes", undefined, {
      continuityRun: advancer,
    });

    // Handoff transition still succeeded; ContinuityRun advance swallowed error.
    expect(result.success).toBe(true);
    expect(result.continuity_stage).toBeUndefined();
  });

  it("works with no seam supplied (backward compatible)", async () => {
    const { db, batches } = makeMockD1("APPROVED");

    const result = await transitionTo(db, "pkg-6", "EXECUTING", "hermes");

    expect(result.success).toBe(true);
    expect(result.continuity_stage).toBeUndefined();
    // The handoff transition still persisted its batch.
    expect(batches.length).toBe(1);
  });

  it("rejects an invalid transition without advancing the ContinuityRun", async () => {
    const { db } = makeMockD1("COMPLETED");
    const { advancer, appendStage } = makeAdvancer();

    const result = await transitionTo(db, "pkg-7", "EXECUTING", "hermes", undefined, {
      continuityRun: advancer,
    });

    expect(result.success).toBe(false);
    expect(appendStage).not.toHaveBeenCalled();
  });
});
