import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";
import { signReceiptToken, signExecutionPayload, signActionReceipt } from "@/lib/capability/receipt-verifier";

const TEST_SECRET = "test_signing_secret_key_32_chars_long_12345";

vi.mock("@/lib/capability/actor", () => ({
  resolveCapabilityActor: vi.fn().mockImplementation(async (req: Request) => {
    const auth = req.headers.get("authorization");
    const tenantHeader = req.headers.get("x-tenant-id");
    if (!auth && !tenantHeader) return null;
    if (auth === "Bearer invalid" || tenantHeader === "anonymous") return null;
    return {
      actorId: "usr_alice",
      actorType: "human",
      tenantId: "tenant_alpha_101",
      workspaceId: "ws_alpha_main",
      roles: ["member"],
      permissions: ["domain:sales", "work:read"],
    };
  }),
}));

describe("POST /api/capability/verify-receipt (P0-1, P0-2, P0-3, SEC-01, EXEC-01)", () => {
  const originalEnv = process.env;
  const mockStorageRecords = new Map<
    string,
    { id: string; tenant_id: string; workspace_id?: string; status: string; reconciled: boolean }
  >();

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      APPROVAL_SIGNING_SECRET: TEST_SECRET,
      IW_GATEWAY_URL: "https://gateway.test",
    };
    mockStorageRecords.clear();
    mockStorageRecords.set("exe_customer_zero_gate_f_verified", {
      id: "exe_customer_zero_gate_f_verified",
      tenant_id: "tenant_alpha_101",
      workspace_id: "ws_alpha_main",
      status: "executed",
      reconciled: true,
    });
    mockStorageRecords.set("rcp_hermes_twin_verified_01", {
      id: "rcp_hermes_twin_verified_01",
      tenant_id: "tenant_alpha_101",
      workspace_id: "ws_alpha_main",
      status: "executed",
      reconciled: true,
    });

    vi.spyOn(global, "fetch").mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const urlStr = typeof input === "string" ? input : (input as URL).toString();
      if (urlStr.includes("/api/v1/workbench/action-audit/")) {
        const parts = urlStr.split("/api/v1/workbench/action-audit/");
        const actionId = decodeURIComponent(parts[1]?.split("?")[0] || "");
        const headers = init?.headers as Record<string, string> | undefined;
        const tenantId = headers?.["x-tenant-id"] || "";
        const record = mockStorageRecords.get(actionId);
        if (!record) {
          return new Response(JSON.stringify({ ok: false, error: "action_audit_not_found" }), {
            status: 404,
            headers: { "Content-Type": "application/json" },
          });
        }
        if (record.tenant_id !== tenantId) {
          return new Response(JSON.stringify({ ok: false, error: "tenant_access_denied" }), {
            status: 403,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(JSON.stringify({ ok: true, receipt: record }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (urlStr.includes("/api/v1/workbench/actor")) {
        const auth = (init?.headers as Record<string, string>)?.authorization;
        const tenantHeader = (init?.headers as Record<string, string>)?.["x-tenant-id"];
        if (auth === "Bearer invalid" || tenantHeader === "anonymous") {
          return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401 });
        }
        return new Response(
          JSON.stringify({
            actor_id: "usr_alice",
            actor_type: "human",
            tenant_id: "tenant_alpha_101",
            workspace_id: "ws_alpha_main",
            roles: ["member"],
            permissions: ["domain:sales", "work:read"],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(JSON.stringify({ error: "not_found" }), { status: 404 });
    });
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.clearAllMocks();
  });

  it("fails closed with HTTP 401 when request is unauthenticated", async () => {
    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiptId: "rcp_test_12345678" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
    const data = await res.json();
    expect(data.error).toBe("unauthorized");
  });

  it("P0-2: fails closed with HTTP 500 when server signing secret is not configured", async () => {
    delete process.env.APPROVAL_SIGNING_SECRET;
    delete process.env.HARNESS_SIGNING_SECRET;

    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101",
      },
      body: JSON.stringify({ receiptId: "rcp_test_12345678" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(500);
    const data = await res.json();
    expect(data.error).toBe("signing_secret_not_configured");
  });

  it("P0-1: rejects token-substitution attack when body.receiptId does not match token prefix", async () => {
    const validTokenForReceiptA = signReceiptToken("rcp_legit_receipt_a", TEST_SECRET);

    // Attacker requests verification of receipt B while providing token for receipt A
    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101",
      },
      body: JSON.stringify({
        receiptId: "rcp_target_receipt_b",
        token: validTokenForReceiptA,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("receipt_id_mismatch");
    expect(data.message).toContain("Requested receiptId");
  });

  it("P0-1: rejects ID mismatch when body.receiptId does not match execution payload identifier", async () => {
    const execution = {
      execution_id: "exe_different_payload_id",
      complete: true,
      tenant_id: "tenant_alpha_101",
      workspace_id: "ws_alpha_main",
      reconciliation: { state: "reconciled", matches: true },
    };
    const signed = signExecutionPayload(execution, TEST_SECRET);

    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101",
      },
      body: JSON.stringify({
        receiptId: "exe_target_different_id",
        executionPayload: signed,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("receipt_id_mismatch");
  });

  it("R20: strictly denies cross-tenant execution payload verification with HTTP 403", async () => {
    const foreignExecution = {
      execution_id: "exe_foreign_tenant_payload",
      complete: true,
      tenant_id: "tenant_victim_999", // Foreign tenant
      workspace_id: "ws_victim",
      reconciliation: { state: "reconciled", matches: true },
    };
    const signed = signExecutionPayload(foreignExecution, TEST_SECRET);

    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101",
      },
      body: JSON.stringify({
        receiptId: "exe_foreign_tenant_payload",
        executionPayload: signed,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.error).toBe("tenant_access_denied");
  });

  it("R20: strictly denies cross-workspace execution payload verification with HTTP 403", async () => {
    const foreignExecution = {
      execution_id: "exe_foreign_workspace_payload",
      complete: true,
      tenant_id: "tenant_alpha_101",
      workspace_id: "ws_other_workspace", // Foreign workspace
      reconciliation: { state: "reconciled", matches: true },
    };
    const signed = signExecutionPayload(foreignExecution, TEST_SECRET);

    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101",
      },
      body: JSON.stringify({
        receiptId: "exe_foreign_workspace_payload",
        executionPayload: signed,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.error).toBe("workspace_access_denied");
  });

  it("P0-1: strictly rejects unsigned execution objects with HTTP 403", async () => {
    const unsignedExecution = {
      execution_id: "exe_unsigned_test_object_01",
      complete: true,
      tenant_id: "tenant_alpha_101",
      workspace_id: "ws_alpha_main",
      manifestDigest: "c".repeat(64),
      reconciliation: { state: "reconciled", matches: true },
    };

    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101",
      },
      body: JSON.stringify({
        receiptId: "exe_unsigned_test_object_01",
        executionPayload: unsignedExecution,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.valid).toBe(false);
    expect(data.cryptographicallyVerified).toBe(false);
    expect(data.error).toBe("unsigned_or_unverified_receipt");
  });

  it("P0-1: strictly rejects execution payload when signature is forged", async () => {
    const forgedExecution = {
      execution_id: "exe_forged_sig_test_01",
      complete: true,
      tenant_id: "tenant_alpha_101",
      workspace_id: "ws_alpha_main",
      signature: "forged_signature_bad_key",
      reconciliation: { state: "reconciled", matches: true },
    };

    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101",
      },
      body: JSON.stringify({
        receiptId: "exe_forged_sig_test_01",
        executionPayload: forgedExecution,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.valid).toBe(false);
    expect(data.error).toBe("invalid_cryptographic_signature");
  });

  it("strictly rejects execution payload when reconciliation state is unreconciled", async () => {
    const unreconciledExecution = {
      execution_id: "exe_unreconciled_test_01",
      complete: true,
      tenant_id: "tenant_alpha_101",
      workspace_id: "ws_alpha_main",
      reconciliation: { state: "mismatch", matches: false },
    };
    const signed = signExecutionPayload(unreconciledExecution, TEST_SECRET);

    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101",
      },
      body: JSON.stringify({
        receiptId: "exe_unreconciled_test_01",
        executionPayload: signed,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.error).toMatch(/unreconciled_execution_state|execution_not_reconciled/);
  });

  it("successfully verifies signed execution payload and returns HTTP 200 with verified authenticity", async () => {
    const validExecution = {
      execution_id: "exe_customer_zero_gate_f_verified",
      complete: true,
      tenant_id: "tenant_alpha_101",
      workspace_id: "ws_alpha_main",
      reconciliation: { state: "reconciled", matches: true },
    };
    const signed = signExecutionPayload(validExecution, TEST_SECRET);

    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101",
      },
      body: JSON.stringify({
        receiptId: "exe_customer_zero_gate_f_verified",
        executionPayload: signed,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.valid).toBe(true);
    expect(data.cryptographicallyVerified).toBe(true);
    expect(data.reconciled).toBe(true);
    expect(data.receiptId).toBe("exe_customer_zero_gate_f_verified");
    expect(data.algorithm).toBe("HMAC-SHA256");
  });

  it("successfully verifies signed receipt token with HTTP 200", async () => {
    const receiptId = "rcp_hermes_twin_verified_01";
    const token = signReceiptToken(receiptId, TEST_SECRET);

    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101",
      },
      body: JSON.stringify({
        receiptId,
        token,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.valid).toBe(true);
    expect(data.cryptographicallyVerified).toBe(true);
    expect(data.receiptId).toBe(receiptId);
  });

  it("P0-3: rejects signed token when receipt does not exist in authoritative storage with HTTP 404", async () => {
    const receiptId = "rcp_unrecorded_in_storage_01";
    // Cryptographically signed token exists
    const token = signReceiptToken(receiptId, TEST_SECRET);

    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101",
      },
      body: JSON.stringify({
        receiptId,
        token,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(404);
    const data = await res.json();
    expect(data.valid).toBe(false);
    expect(data.error).toBe("receipt_not_found_in_authoritative_storage");
    expect(data.message).toContain("Receipt does not exist in authoritative tenant ledger.");
  });

  it("P0-3: rejects signed execution payload when receipt does not exist in authoritative storage with HTTP 404", async () => {
    const execution = {
      execution_id: "exe_unrecorded_in_storage_02",
      complete: true,
      tenant_id: "tenant_alpha_101",
      workspace_id: "ws_alpha_main",
      reconciliation: { state: "reconciled", matches: true },
    };
    const signed = signExecutionPayload(execution, TEST_SECRET);

    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101",
      },
      body: JSON.stringify({
        receiptId: "exe_unrecorded_in_storage_02",
        executionPayload: signed,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(404);
    const data = await res.json();
    expect(data.valid).toBe(false);
    expect(data.error).toBe("receipt_not_found_in_authoritative_storage");
  });

  it("P0-3: rejects verification when authoritative storage reports receipt is unreconciled with HTTP 403", async () => {
    const receiptId = "exe_unreconciled_in_ledger_03";
    mockStorageRecords.set(receiptId, {
      id: receiptId,
      tenant_id: "tenant_alpha_101",
      workspace_id: "ws_alpha_main",
      status: "pending_reconciliation",
      reconciled: false,
    });

    const execution = {
      execution_id: receiptId,
      complete: true,
      tenant_id: "tenant_alpha_101",
      workspace_id: "ws_alpha_main",
      reconciliation: { state: "reconciled", matches: true }, // Client falsely claims reconciled
    };
    const signed = signExecutionPayload(execution, TEST_SECRET);

    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101",
      },
      body: JSON.stringify({
        receiptId,
        executionPayload: signed,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.valid).toBe(false);
    expect(data.error).toBe("execution_not_reconciled");
    expect(data.message).toContain("Execution has not been reconciled in authoritative ledger.");
  });

  it("P0-3: rejects verification when authoritative storage reports receipt belongs to foreign tenant with HTTP 403", async () => {
    const receiptId = "rcp_foreign_tenant_ledger_04";
    mockStorageRecords.set(receiptId, {
      id: receiptId,
      tenant_id: "tenant_other_999", // Stored under another tenant
      workspace_id: "ws_other",
      status: "executed",
      reconciled: true,
    });

    const token = signReceiptToken(receiptId, TEST_SECRET);

    const req = new NextRequest("https://app.spineworkspace.com/api/capability/verify-receipt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant_alpha_101", // Caller is tenant_alpha_101
      },
      body: JSON.stringify({
        receiptId,
        token,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.valid).toBe(false);
    expect(data.error).toBe("tenant_access_denied");
  });
});
