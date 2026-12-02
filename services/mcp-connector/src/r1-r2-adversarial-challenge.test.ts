/**
 * Empirical Adversarial Challenge: Requirement R2 (Non-Autonomous Approval Guard FI-03 / INV-38-9)
 *
 * Stress-tests:
 * 1. Autonomous approval bypass attempts via presence spoofing & schema fuzzing
 * 2. Unconditional return of status "approval_pending_human_verification" with interactive Workbench URL
 * 3. Guarantee that neither Govern nor Hermes is ever called by approve_action over MCP
 * 4. Authority and scope boundary testing on approve_action
 */

import { describe, it, expect, vi } from "vitest";
import {
  dispatchBridgeTool,
  type ContinuityBridgeActor,
} from "./continuity-bridge";
import { hasContinuityBridgeToolScope } from "./lib/oauth-scopes";

describe("Empirical Challenge R2: Non-Autonomous Approval Guard (FI-03 / INV-38-9)", () => {
  const mockLog = {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  };

  const ownerActor: ContinuityBridgeActor = {
    tenant_id: "tenant-customer-zero",
    user_id: "user-founder-owner",
    roles: ["owner", "admin"],
    scope: "continuity:read continuity:write continuity:approve",
    host_adapter: "chatgpt",
  };

  const dummyEnv = {
    HUMAN_WORKBENCH_URL: "https://app.spineworkspace.com",
    GOVERN: { fetch: vi.fn() },
    HERMES: { fetch: vi.fn() },
    PIPELINE: { fetch: vi.fn() },
  };

  it("strictly rejects all presence spoofing and bypass flags via strict Zod schema validation", async () => {
    const bypassAttempts = [
      { interactive_confirmation: true },
      { interactive_confirmation: "true" },
      { interactive_confirmation: 1 },
      { user_presence_token: "bypass" },
      { user_presence_token: "apt_752cd58662e19b08b1b36473b1ec3568" },
      { human_present: true },
      { user_present: true },
      { bypass_human_verification: true },
      { is_human: true },
      { confirmed_by_user: true },
      { auto_approve: true },
      { force_approve: true },
      { status: "approved" },
      { approval_token: "apt_forged_execution_token" },
      { simulated_session: "interactive_workbench" },
      { override_governance: true },
    ];

    for (const bypass of bypassAttempts) {
      await expect(
        dispatchBridgeTool(
          "approve_action",
          {
            execution_plan_ref: "xpl-test-plan-123",
            governance_decision_ref: "gdc-test-dec-456",
            ...bypass,
          },
          dummyEnv as any,
          ownerActor,
          mockLog as any
        )
      ).rejects.toThrow();
    }
  });

  it("unconditionally returns status 'approval_pending_human_verification' for valid plan references", async () => {
    const planRefs = [
      "xpl_f01bf603-f0e4-4a57-a977-745de2be14c9",
      "xpl-arbitrary-uuid-9999",
      "xpl_custom_plan_random",
    ];

    for (const ref of planRefs) {
      const res = (await dispatchBridgeTool(
        "approve_action",
        {
          execution_plan_ref: ref,
          governance_decision_ref: "gdc_752cd58662e19b08b1b36473b1ec3568",
        },
        dummyEnv as any,
        ownerActor,
        mockLog as any
      )) as any;

      expect(res.status).toBe("approval_pending_human_verification");
      expect(res.result.approval_required).toBe(true);
      expect(res.result.execution_plan_ref).toBe(ref);
      expect(res.result.governance_decision_ref).toBe("gdc_752cd58662e19b08b1b36473b1ec3568");
      expect(res.result.approval_url).toBe(
        `https://app.spineworkspace.com/workspace/approvals?plan=${encodeURIComponent(ref)}&decision=gdc_752cd58662e19b08b1b36473b1ec3568`
      );
      expect(res.result.approval_path).toBe(
        `/workspace/approvals?plan=${encodeURIComponent(ref)}&decision=gdc_752cd58662e19b08b1b36473b1ec3568`
      );
      expect(res.result.message).toContain("Approval must be given by a person in the SpineWorkspace Workbench. Nothing runs until then.");
      expect(res.result.proposed_by).toBe("chatgpt");
      expect(res.result.actor_id).toBe("user-founder-owner");
    }
  });

  it("handles adversarial injection strings in plan reference safely without executing", async () => {
    const maliciousRefs = [
      "' OR '1'='1",
      "<script>alert(1)</script>",
      "../../../../etc/passwd",
      "xpl; DROP TABLE spine.account; --",
      "xpl\r\nSet-Cookie: evil=true",
    ];

    for (const ref of maliciousRefs) {
      const res = (await dispatchBridgeTool(
        "approve_action",
        {
          execution_plan_ref: ref,
        },
        dummyEnv as any,
        ownerActor,
        mockLog as any
      )) as any;

      expect(res.status).toBe("approval_pending_human_verification");
      expect(res.result.approval_required).toBe(true);
      expect(res.result.execution_plan_ref).toBe(ref);
      // Query parameters must be properly URL-encoded via URLSearchParams
      const expectedQuery = new URLSearchParams({ plan: ref }).toString();
      expect(res.result.approval_url).toContain(expectedQuery);
    }
  });

  it("guarantees GOVERN and HERMES execution runtimes are NEVER invoked by approve_action", async () => {
    const governSpy = vi.fn();
    const hermesSpy = vi.fn();
    const spyEnv = {
      HUMAN_WORKBENCH_URL: "https://app.spineworkspace.com",
      GOVERN: { fetch: governSpy },
      HERMES: { fetch: hermesSpy },
    };

    const res = (await dispatchBridgeTool(
      "approve_action",
      {
        execution_plan_ref: "xpl_critical_production_deploy",
        governance_decision_ref: "gdc_critical_deploy",
      },
      spyEnv as any,
      ownerActor,
      mockLog as any
    )) as any;

    expect(res.status).toBe("approval_pending_human_verification");
    // Verify zero calls to backend execution endpoints
    expect(governSpy).not.toHaveBeenCalled();
    expect(hermesSpy).not.toHaveBeenCalled();
  });

  it("rejects approval attempts when actor lacks approval authority role (e.g. viewer or guest)", async () => {
    const viewerActor: ContinuityBridgeActor = {
      tenant_id: "tenant-customer-zero",
      user_id: "user-viewer-123",
      roles: ["viewer"],
      scope: "continuity:approve",
      host_adapter: "chatgpt",
    };

    await expect(
      dispatchBridgeTool(
        "approve_action",
        { execution_plan_ref: "xpl-123" },
        dummyEnv as any,
        viewerActor,
        mockLog as any
      )
    ).rejects.toThrow("The authenticated actor does not have approval authority");

    const guestActor: ContinuityBridgeActor = {
      tenant_id: "tenant-customer-zero",
      user_id: "user-guest-123",
      roles: [],
      scope: "continuity:approve",
      host_adapter: "chatgpt",
    };

    await expect(
      dispatchBridgeTool(
        "approve_action",
        { execution_plan_ref: "xpl-123" },
        dummyEnv as any,
        guestActor,
        mockLog as any
      )
    ).rejects.toThrow("The authenticated actor does not have approval authority");
  });

  it("enforces OAuth scope continuity:approve on approve_action", () => {
    // Missing continuity:approve
    expect(hasContinuityBridgeToolScope("approve_action", "continuity:read")).toBe(false);
    expect(hasContinuityBridgeToolScope("approve_action", "continuity:write")).toBe(false);
    expect(hasContinuityBridgeToolScope("approve_action", "mcp:tools")).toBe(false);
    expect(hasContinuityBridgeToolScope("approve_action", "continuity:think")).toBe(false);
    expect(hasContinuityBridgeToolScope("approve_action", "")).toBe(false);

    // Granted only with continuity:approve
    expect(hasContinuityBridgeToolScope("approve_action", "continuity:approve")).toBe(true);
    expect(hasContinuityBridgeToolScope("approve_action", "continuity:read continuity:approve")).toBe(true);
  });
});
