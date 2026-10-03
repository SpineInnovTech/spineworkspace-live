/**
 * Workbench approve → Hermes promotion queue → Pipeline normalizer gate.
 * Proves the Workbench hot-path envelope is structurally accepted (reaches
 * canonical write gate), not quarantined as promotion_envelope_invalid.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import { handleExecutionOutcome } from "../../pipeline/src/normalizer/index";

import { routeWorkbenchCapabilityRequest } from "./workbench-capabilities";
import {
  buildGovernedChainServices,
  buildGovernedSalesforceProposal,
  createGovernedApproveDb,
  governedActor,
  hyperdrive,
} from "./test/governed-workbench-harness";
import { SERVICE_SECRET } from "../../conformance/src/lib/chain-harness";

const { proxy, createNangoClientMock } = vi.hoisted(() => ({
  proxy: vi.fn(),
  createNangoClientMock: vi.fn(),
}));

vi.mock("./lib/nango-client", () => ({
  createNangoClient: createNangoClientMock,
}));

vi.mock("./spine-postgres", () => ({
  createCanonicalSpineWriter: (hyperdrive: unknown) => {
    if (!hyperdrive) return null;
    return async () => ({
      id: "uuid-mock",
      canonicalId: "mock",
      version: 1,
      deduplicated: false,
    });
  },
}));

function makeQuarantineDb(captured: { sql: string; params: unknown[] }[]) {
  return {
    prepare(sql: string) {
      let params: unknown[] = [];
      const api: {
        bind: (...args: unknown[]) => typeof api;
        run: () => Promise<{ success: boolean; meta: Record<string, never> }>;
        first: () => Promise<null>;
        all: () => Promise<{ results: never[]; success: boolean; meta: Record<string, never> }>;
      } = {
        bind(...args: unknown[]) {
          params = args;
          return api;
        },
        async run() {
          captured.push({ sql, params });
          return { success: true, meta: {} };
        },
        async first() {
          return null;
        },
        async all() {
          return { results: [], success: true, meta: {} };
        },
      };
      return api;
    },
  } as unknown as D1Database;
}

describe("Workbench promotion → normalizer execution-outcome gate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    proxy.mockResolvedValue({ id: "nango-should-not-run" });
    createNangoClientMock.mockReturnValue({ proxy });
  });

  it("accepts the Workbench governed promotion envelope through validation", async () => {
    const { ...proposal } = await buildGovernedSalesforceProposal("wcp-promotion-norm");
    const { db } = createGovernedApproveDb(proposal);
    const { govern, hermes, promotionQueue, settleHermesWaitUntil } = buildGovernedChainServices();

    const approveResponse = await routeWorkbenchCapabilityRequest(
      new Request(
        "https://app.spineworkspace.com/api/v1/workbench/capability-plans/wcp-promotion-norm/approve",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmation: "approve" }),
        }
      ),
      {
        DB: db as never,
        SERVICE_SECRET,
        GOVERN: govern as never,
        HERMES: hermes as never,
        HYPERDRIVE: hyperdrive as never,
        CACHE: { delete: vi.fn(async () => {}) } as never,
      },
      governedActor
    );
    expect(approveResponse?.status).toBe(200);
    await settleHermesWaitUntil();
    expect(promotionQueue.messages).toHaveLength(1);

    const promotionMessage = promotionQueue.messages[0] as {
      stage: string;
      tenant_id: string;
      source: string;
      source_type: string;
      payload: Record<string, unknown>;
      metadata: { trace_id: string; attempt: number; received_at: string };
    };

    const quarantineWrites: { sql: string; params: unknown[] }[] = [];
    await handleExecutionOutcome(promotionMessage, {
      D1: makeQuarantineDb(quarantineWrites),
    } as never);

    expect(quarantineWrites).toHaveLength(1);
    expect(quarantineWrites[0].params[6]).toBe("sectorize_write_failed");
    expect(String(quarantineWrites[0].params[7])).toContain("neon_unavailable");
    expect(quarantineWrites[0].params[6]).not.toBe("promotion_envelope_invalid");
  });
});
