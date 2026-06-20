/**
 * S11 Bypass Guard — Regression Tests
 *
 * Asserts:
 * - External tenants cannot enter S11 (routed to handoff_layer)
 * - null/undefined/malformed tenant_class defaults to external → handoff_layer
 * - customer_zero tenants enter S11
 */

import { describe, it, expect } from "vitest";
import { dispatch, type DispatchEnv } from "./dispatch";
import type { HandoffPackage } from "@integratewise/types";

// Mock D1 database
function createMockDb(tenantClass: string | null): D1Database {
  return {
    prepare: () => ({
      bind: () => ({
        first: async () => (tenantClass !== null ? { tenant_class: tenantClass } : null),
      }),
    }),
  } as unknown as D1Database;
}

function createPkg(tenantId: string): HandoffPackage {
  return {
    package_id: "pkg-test-001",
    proposal_id: "prop-test-001",
    tenant_id: tenantId,
    tenant_class: "external",
    adapter_target: "json",
    action: { kind: "test", target: "test.entity", params: {} },
    evidence: [],
    success_criteria: [],
    governance_stamp: {
      decision_id: "dec-001",
      policy_id: "pol-001",
      approver: "user-001",
      decided_at: "2026-06-19T00:00:00Z",
      audit_id: "aud-001",
    },
    idempotency_key: "idem-test-001",
    created_at: "2026-06-19T00:00:00Z",
    expires_at: "2026-06-20T00:00:00Z",
    state: "APPROVED",
  };
}

describe("S11 Dispatch Guard", () => {
  it("routes 'external' tenant to handoff_layer", async () => {
    const env: DispatchEnv = { D1: createMockDb("external") };
    const result = await dispatch(createPkg("tenant-ext-001"), env);
    expect(result.path).toBe("handoff_layer");
    expect(result.tenant_class).toBe("external");
  });

  it("routes 'customer_zero' tenant to s11_native", async () => {
    const env: DispatchEnv = { D1: createMockDb("customer_zero") };
    const result = await dispatch(createPkg("iw-customer-zero"), env);
    expect(result.path).toBe("s11_native");
    expect(result.tenant_class).toBe("customer_zero");
  });

  it("routes null tenant_class (not in DB) to handoff_layer (fail-safe)", async () => {
    const env: DispatchEnv = { D1: createMockDb(null) };
    const result = await dispatch(createPkg("tenant-unknown"), env);
    expect(result.path).toBe("handoff_layer");
    expect(result.tenant_class).toBe("external");
  });

  it("routes undefined/missing tenant_config row to handoff_layer (fail-safe)", async () => {
    // DB returns null (no row found)
    const env: DispatchEnv = { D1: createMockDb(null) };
    const result = await dispatch(createPkg("tenant-missing"), env);
    expect(result.path).toBe("handoff_layer");
    expect(result.tenant_class).toBe("external");
  });

  it("routes malformed tenant_class value to handoff_layer (fail-safe)", async () => {
    const env: DispatchEnv = { D1: createMockDb("invalid_value") };
    const result = await dispatch(createPkg("tenant-malformed"), env);
    expect(result.path).toBe("handoff_layer");
    expect(result.tenant_class).toBe("external");
  });

  it("handles D1 error gracefully — defaults to external", async () => {
    const errorDb = {
      prepare: () => ({
        bind: () => ({
          first: async () => {
            throw new Error("D1 unavailable");
          },
        }),
      }),
    } as unknown as D1Database;

    const env: DispatchEnv = { D1: errorDb };
    const result = await dispatch(createPkg("tenant-error"), env);
    expect(result.path).toBe("handoff_layer");
    expect(result.tenant_class).toBe("external");
  });
});
