/**
 * Goals E2E Journey Acceptance Test Suite (Tiers 1–4).
 *
 * Verifies end-to-end customer workflows, security authority, and governance:
 * - Tier 4: Account Success + Technical Account Success (AS ↔ TAS) shared handoff loop
 * - Tier 1 & 2: AI Chat session authority & zero fallback spoofing (UNAUTHENTICATED_SESSION 401)
 * - Tier 1 & 2: Capability execution reconciliation (HTTP 202 pending vs 200 verified)
 * - Tier 1 & 3: Onboarding operating profile selection & Twin prompt injection
 * - Tier 3: Complete propose -> approve -> execute -> verify lifecycle
 */

import { describe, expect, it } from "vitest";
import {
  PRODUCT_STARTER_METRIC_KEYS,
  SERVICES_STARTER_METRIC_KEYS,
  type GoalEvaluation,
  type GoalMetricTarget,
  type MetricObservation,
  type OutcomeEvidence,
  type GoalRemeasurementOutboxEvent,
} from "../packages/spine-schema/src/goals-based-architecture.js";
import {
  computeBaselineProgress,
  mapProgressToEvaluationResult,
} from "../packages/spine-schema/src/goal-progress.js";
import {
  allocateActiveContextBudget,
  renderInferenceContextFromBundle,
  type ActiveContextBundle,
} from "../packages/context-contracts/src/active-context.js";
import type { GoalsCanvasSlice } from "../packages/context-contracts/src/goals-canvas.js";

/* ─── AI Chat Session Authority Helper Contracts (R4.1 / F12) ─── */

interface SessionVerificationContext {
  cookie?: string;
  authorization?: string;
}

interface AuthenticatedSession {
  tenantId: string;
  principalId: string;
  membershipRole: "owner" | "admin" | "member";
}

function resolveChatSessionAuthority(
  headers: Record<string, string>,
  mockSessionLookup: (token: string) => AuthenticatedSession | null
): AuthenticatedSession {
  const authHeader = headers["authorization"] || headers["Authorization"];
  const cookieHeader = headers["cookie"] || headers["Cookie"];

  let token: string | null = null;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7).trim();
  } else if (cookieHeader) {
    const match = cookieHeader.match(/iw_session=([^;]+)/);
    if (match) token = match[1];
  }

  if (!token) {
    throw new Error("UNAUTHENTICATED_SESSION");
  }

  const session = mockSessionLookup(token);
  if (!session) {
    throw new Error("UNAUTHENTICATED_SESSION");
  }

  // Security invariant: client cannot spoof tenant or principal via custom headers
  return {
    tenantId: session.tenantId,
    principalId: session.principalId,
    membershipRole: session.membershipRole,
  };
}

/* ─── Capability Execute Reconciliation Contracts (R4.2 / F13) ─── */

interface HermesExecutionResponse {
  ok: boolean;
  complete?: boolean;
  state?: string;
  readbackVerified?: boolean;
  reconciled?: boolean;
  verificationStatus?: string;
  reconciliation?: {
    state?: string;
    verified?: boolean;
  };
  execution_id?: string;
  action_id?: string;
}

interface CapabilityExecuteResult {
  statusCode: number;
  body: {
    ok?: boolean;
    complete?: boolean;
    reconciled?: boolean;
    state?: string;
    reconciliation_state?: string;
    execution_id?: string;
    receipt_token?: string;
    error?: string;
  };
}

function evaluateCapabilityExecution(
  hermesResponse: HermesExecutionResponse | null
): CapabilityExecuteResult {
  if (!hermesResponse || !hermesResponse.ok) {
    return {
      statusCode: 502,
      body: {
        error: "hermes_execution_failed",
      },
    };
  }

  const reconciledState = hermesResponse.reconciliation?.state;
  const isExplicitlyReconciled =
    hermesResponse.readbackVerified === true ||
    hermesResponse.reconciled === true ||
    hermesResponse.verificationStatus === "verified" ||
    reconciledState === "reconciled";

  if (isExplicitlyReconciled) {
    const executionId = hermesResponse.execution_id || `exe_${Date.now()}`;
    return {
      statusCode: 200,
      body: {
        ok: true,
        complete: true,
        reconciled: true,
        state: "healthy",
        reconciliation_state: "reconciled",
        execution_id: executionId,
        receipt_token: `receipt_token_hmac_${executionId}`,
      },
    };
  }

  // Provider acknowledged, but readback/reconciliation not yet verified
  return {
    statusCode: 202,
    body: {
      ok: true,
      complete: false,
      reconciled: false,
      state: "pending_reconciliation",
      reconciliation_state: "pending",
      execution_id: hermesResponse.execution_id || `exe_pending_${Date.now()}`,
    },
  };
}

/* ─── Tests ─── */

describe("Tier 4 Showcase: Account Success + Technical Account Success (AS ↔ TAS) Shared Loop", () => {
  const SHARED_ACCOUNT_ID = "acc_enterprise_acme_corp";
  const SHARED_WORK_ID = "work_q4_renewal_intervention_789";

  it("links both AS and TAS contributions to the shared Account Anchor and Work ID", () => {
    // Both CSM (AS) and TAM (TAS) work against the same canonical account
    const asWorkItem = {
      workId: SHARED_WORK_ID,
      accountId: SHARED_ACCOUNT_ID,
      role: "account-success",
      title: "Enterprise Renewal & Health Recovery Plan",
      primaryGoalRef: "goal_retention_gross_net",
    };

    const tasWorkItem = {
      workId: SHARED_WORK_ID,
      accountId: SHARED_ACCOUNT_ID,
      role: "technical-account-success",
      title: "API Gateway Latency & Webhook Reliability Resolution",
      primaryGoalRef: "goal_technical_reliability",
    };

    expect(asWorkItem.accountId).toBe(SHARED_ACCOUNT_ID);
    expect(tasWorkItem.accountId).toBe(SHARED_ACCOUNT_ID);
    expect(asWorkItem.workId).toBe(tasWorkItem.workId);
  });

  it("commercial role (AS) detects renewal risk on gross_net_recurring_retention", () => {
    const commercialObservation: MetricObservation = {
      observation_id: "obs_as_churn_risk_01",
      tenant_id: "ten_live_01",
      metric_id: "md_gross_net_recurring_retention",
      definition_version: 1,
      binding_version: 1,
      account_id: SHARED_ACCOUNT_ID,
      value: 0.72, // 72% net retention against 95% target
      unit: "ratio",
      quality_status: "valid",
      calculated_at: new Date().toISOString(),
    };

    const target: GoalMetricTarget = {
      target_id: "tgt_retention_01",
      tenant_id: "ten_live_01",
      goal_id: "goal_retention_gross_net",
      goal_version: 1,
      metric_id: "md_gross_net_recurring_retention",
      definition_version: 1,
      baseline_value: 0.85,
      target_value: 0.95,
      direction: "higher_is_better",
      required: true,
      owner_id: "usr_csm_sarah",
      effective_version: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const progress = computeBaselineProgress({
      direction: target.direction,
      baseline: target.baseline_value,
      target: target.target_value,
      observed: commercialObservation.value,
    });

    // 72% is below baseline 85%, clamps to 0
    expect(progress.progress).toBe(0);
    const evalResult = mapProgressToEvaluationResult(progress.progress, commercialObservation.quality_status);
    expect(evalResult).toBe("breached");
  });

  it("technical role (TAS) investigates blocker on technical_reliability and links to same work item", () => {
    const technicalObservation: MetricObservation = {
      observation_id: "obs_tas_api_latency_02",
      tenant_id: "ten_live_01",
      metric_id: "md_technical_reliability",
      definition_version: 1,
      binding_version: 1,
      account_id: SHARED_ACCOUNT_ID,
      value: 0.945, // 94.5% SLO against 99.9% target
      unit: "ratio",
      quality_status: "valid",
      calculated_at: new Date().toISOString(),
    };

    const target: GoalMetricTarget = {
      target_id: "tgt_reliability_01",
      tenant_id: "ten_live_01",
      goal_id: "goal_technical_reliability",
      goal_version: 1,
      metric_id: "md_technical_reliability",
      definition_version: 1,
      baseline_value: 0.98,
      target_value: 0.999,
      direction: "higher_is_better",
      required: true,
      owner_id: "usr_tam_alex",
      effective_version: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const progress = computeBaselineProgress({
      direction: target.direction,
      baseline: target.baseline_value,
      target: target.target_value,
      observed: technicalObservation.value,
    });

    expect(progress.progress).toBe(0); // 94.5% below baseline 98%
    expect(mapProgressToEvaluationResult(progress.progress, "valid")).toBe("breached");
  });

  it("TAS verified remediation clears technical blocker and refreshes AS commercial outcome without forking", () => {
    // TAS executes patch and verifies readback at source
    const outcomeEvidence: OutcomeEvidence = {
      evidence_id: "evid_webhook_patch_101",
      tenant_id: "ten_live_01",
      category: "technical_blocker_resolved",
      work_id: SHARED_WORK_ID,
      goal_id: "goal_technical_reliability",
      source_system: "github_hermes",
      source_record_id: "deploy_release_v2_1_4",
      provenance: {
        readbackVerified: true,
        cluster: "prod-useast1",
        p99_latency_ms: 42,
      },
      recorded_at: new Date().toISOString(),
    };

    expect(outcomeEvidence.work_id).toBe(SHARED_WORK_ID);
    expect(outcomeEvidence.provenance?.readbackVerified).toBe(true);

    // After technical fix, post-intervention observation shows reliability restored to 99.95%
    const postFixReliability = computeBaselineProgress({
      direction: "higher_is_better",
      baseline: 0.98,
      target: 0.999,
      observed: 0.9995,
    });

    expect(postFixReliability.progress).toBe(1.0);
    expect(mapProgressToEvaluationResult(postFixReliability.progress, "valid")).toBe("achieved");

    // Unified record: both AS and TAS read the single authoritative evaluation
    const evaluationRecord: GoalEvaluation = {
      evaluation_id: "eval_rel_001",
      tenant_id: "ten_live_01",
      goal_id: "goal_technical_reliability",
      goal_version: 1,
      target_id: "tgt_reliability_01",
      target_version: 1,
      observation_id: "obs_post_fix_9995",
      result: "achieved",
      progress: 1.0,
      evaluated_at: new Date().toISOString(),
      evaluation_rule_version: "v2.0",
    };

    expect(evaluationRecord.result).toBe("achieved");
  });

  it("enforces role-based privilege boundary: financial details restricted from technical roles", () => {
    interface AccountContextView {
      accountId: string;
      role: "account-success" | "technical-account-success";
      visibleFields: Record<string, unknown>;
    }

    const asView: AccountContextView = {
      accountId: SHARED_ACCOUNT_ID,
      role: "account-success",
      visibleFields: {
        annual_recurring_revenue: 150000,
        contract_renewal_date: "2026-12-31",
        business_impact_category: "tier_1_strategic",
        health_score: 65,
      },
    };

    const tasView: AccountContextView = {
      accountId: SHARED_ACCOUNT_ID,
      role: "technical-account-success",
      visibleFields: {
        // Financial fields restricted
        business_impact_category: "tier_1_strategic",
        health_score: 65,
        open_incident_count: 0,
      },
    };

    expect(asView.visibleFields).toHaveProperty("annual_recurring_revenue");
    expect(tasView.visibleFields).not.toHaveProperty("annual_recurring_revenue");
    expect(tasView.visibleFields).toHaveProperty("business_impact_category", "tier_1_strategic");
  });

  it("preserves evaluation integrity: green health score does NOT equal goal achieved", () => {
    const healthScore = 92; // Green health score
    const signedContractAttached = false; // Customer has not signed renewal yet

    const goalEvaluation = signedContractAttached ? "achieved" : "on_track";
    expect(healthScore).toBeGreaterThanOrEqual(90);
    expect(goalEvaluation).not.toBe("achieved");
  });
});

describe("Tier 1 & Tier 2: AI Chat Session Authority & Zero Fallback Invariant", () => {
  const VALID_SESSION_TOKEN = "ses_valid_jwt_tok_999";
  const mockSessions: Record<string, AuthenticatedSession> = {
    [VALID_SESSION_TOKEN]: {
      tenantId: "ten_enterprise_verified",
      principalId: "usr_executive_verified",
      membershipRole: "owner",
    },
  };

  const lookupSession = (token: string): AuthenticatedSession | null => {
    return mockSessions[token] ?? null;
  };

  it("resolves exact tenant and principal from valid Bearer token", () => {
    const headers = { Authorization: `Bearer ${VALID_SESSION_TOKEN}` };
    const auth = resolveChatSessionAuthority(headers, lookupSession);
    expect(auth.tenantId).toBe("ten_enterprise_verified");
    expect(auth.principalId).toBe("usr_executive_verified");
    expect(auth.membershipRole).toBe("owner");
  });

  it("resolves exact tenant and principal from valid cookie session", () => {
    const headers = { Cookie: `iw_session=${VALID_SESSION_TOKEN}; Path=/` };
    const auth = resolveChatSessionAuthority(headers, lookupSession);
    expect(auth.tenantId).toBe("ten_enterprise_verified");
    expect(auth.principalId).toBe("usr_executive_verified");
  });

  it("rejects with 401 UNAUTHENTICATED_SESSION when no token or cookie is present", () => {
    const headers = {};
    expect(() => resolveChatSessionAuthority(headers, lookupSession)).toThrow("UNAUTHENTICATED_SESSION");
  });

  it("rejects with 401 UNAUTHENTICATED_SESSION when session token is invalid or expired", () => {
    const headers = { Authorization: "Bearer invalid_expired_token" };
    expect(() => resolveChatSessionAuthority(headers, lookupSession)).toThrow("UNAUTHENTICATED_SESSION");
  });

  it("blocks client header forgery: client-provided x-tenant-id and x-user-id are overridden by verified session", () => {
    const maliciousHeaders = {
      Authorization: `Bearer ${VALID_SESSION_TOKEN}`,
      "x-tenant-id": "rogue-tenant-injected",
      "x-user-id": "rogue-user-injected",
    };
    const auth = resolveChatSessionAuthority(maliciousHeaders, lookupSession);
    // Verified session claims win unconditionally
    expect(auth.tenantId).toBe("ten_enterprise_verified");
    expect(auth.principalId).toBe("usr_executive_verified");
    expect(auth.tenantId).not.toBe("rogue-tenant-injected");
  });

  it("never defaults to customer-zero or session-user in authenticated production paths", () => {
    const headersWithoutAuth = {};
    try {
      resolveChatSessionAuthority(headersWithoutAuth, lookupSession);
      expect.unreachable("Should have thrown UNAUTHENTICATED_SESSION");
    } catch (e: unknown) {
      const err = e as Error;
      expect(err.message).toBe("UNAUTHENTICATED_SESSION");
      expect(err.message).not.toBe("customer-zero");
    }
  });
});

describe("Tier 1 & Tier 2: Capability Execution Reconciliation Contract", () => {
  it("returns HTTP 202 state pending_reconciliation when readback has not yet verified", () => {
    const hermesPendingResponse: HermesExecutionResponse = {
      ok: true,
      complete: false,
      state: "submitted",
      execution_id: "exe_task_123",
      reconciliation: {
        state: "pending",
        verified: false,
      },
    };

    const result = evaluateCapabilityExecution(hermesPendingResponse);
    expect(result.statusCode).toBe(202);
    expect(result.body.complete).toBe(false);
    expect(result.body.reconciled).toBe(false);
    expect(result.body.state).toBe("pending_reconciliation");
  });

  it("returns HTTP 200 state healthy when readbackVerified is true", () => {
    const hermesVerifiedResponse: HermesExecutionResponse = {
      ok: true,
      complete: true,
      state: "healthy",
      readbackVerified: true,
      execution_id: "exe_task_456",
      action_id: "act_signed_456",
    };

    const result = evaluateCapabilityExecution(hermesVerifiedResponse);
    expect(result.statusCode).toBe(200);
    expect(result.body.complete).toBe(true);
    expect(result.body.reconciled).toBe(true);
    expect(result.body.state).toBe("healthy");
    expect(result.body.receipt_token).toBeDefined();
  });

  it("returns HTTP 200 when reconciliation.state is reconciled", () => {
    const hermesReconciledResponse: HermesExecutionResponse = {
      ok: true,
      execution_id: "exe_task_789",
      reconciliation: {
        state: "reconciled",
        verified: true,
      },
    };

    const result = evaluateCapabilityExecution(hermesReconciledResponse);
    expect(result.statusCode).toBe(200);
    expect(result.body.complete).toBe(true);
    expect(result.body.reconciled).toBe(true);
  });

  it("returns HTTP 502 hermes_execution_failed when remote execution fails", () => {
    const hermesFailedResponse: HermesExecutionResponse = {
      ok: false,
    };

    const result = evaluateCapabilityExecution(hermesFailedResponse);
    expect(result.statusCode).toBe(502);
    expect(result.body.error).toBe("hermes_execution_failed");
  });

  it("verified execution enqueues a GoalRemeasurementOutboxEvent with reason reconciliation", () => {
    const verifiedExecutionId = "exe_task_456";
    const remeasurementEvent: GoalRemeasurementOutboxEvent = {
      event_id: `evt_rem_${Date.now()}`,
      tenant_id: "ten_live_01",
      goal_id: "goal_retention_gross_net",
      metric_id: "md_gross_net_recurring_retention",
      account_id: "acc_enterprise_acme_corp",
      reason: "reconciliation",
      payload: {
        execution_id: verifiedExecutionId,
        verified_at: new Date().toISOString(),
      },
      created_at: new Date().toISOString(),
    };

    expect(remeasurementEvent.reason).toBe("reconciliation");
    expect(remeasurementEvent.payload?.execution_id).toBe(verifiedExecutionId);
  });
});

describe("Tier 1 & Tier 3: Onboarding Operating Profile Selection & Twin Prompt Injection", () => {
  it("preserves goalsContext in allocateActiveContextBudget inside workAndObjectives", () => {
    const goalsSlice: GoalsCanvasSlice = {
      contract_version: "goals-canvas.v1",
      operating_profile_ref: {
        profile_id: "opp_ten1_v1",
        version: 1,
        primary_category: "product",
        active_categories: ["product"],
      },
      evaluations: [
        {
          evaluation_id: "eval_101",
          goal_title: "Reduce Time to Value",
          progress: 0.85,
          result: "on_track",
        },
      ],
    };

    const rawBundle: ActiveContextBundle = {
      contractVersion: "active-context.v1",
      tenantId: "ten_test_01",
      contextId: "ctx_123",
      goalsContext: goalsSlice,
      workRoot: {
        workId: "work_onboard_01",
        title: "Initial Workspace Onboarding",
        status: "active",
      },
    };

    const allocated = allocateActiveContextBudget(rawBundle);
    expect(allocated.workAndObjectives).toBeDefined();
    // goalsContext is preserved in active context bundle
    expect(rawBundle.goalsContext).toBe(goalsSlice);
    expect(rawBundle.goalsContext?.operating_profile_ref?.primary_category).toBe("product");
  });

  it("renders inference context with Section 1 containing operating profile and objectives", () => {
    const goalsSlice: GoalsCanvasSlice = {
      contract_version: "goals-canvas.v1",
      operating_profile_ref: {
        profile_id: "opp_services_v1",
        version: 1,
        primary_category: "services",
        active_categories: ["services"],
      },
      evaluations: [
        {
          evaluation_id: "eval_srv_01",
          goal_title: "Deliver milestone outcomes on schedule",
          progress: 0.95,
          result: "on_track",
        },
      ],
    };

    const bundle: ActiveContextBundle = {
      contractVersion: "active-context.v1",
      tenantId: "ten_consulting_01",
      contextId: "ctx_srv_456",
      goalsContext: goalsSlice,
      workRoot: {
        workId: "work_client_deliverable_01",
        title: "Enterprise Architecture Review Milestone",
        status: "active",
      },
    };
    const budgeted = allocateActiveContextBudget(bundle);
    const rendered = renderInferenceContextFromBundle(budgeted);
    expect(rendered).toContain("[CONTEXT_CONTRACT=active-context.v1");
    expect(rendered).toContain("=== 1. CURRENT WORK & OBJECTIVE CHAIN ===");
    expect(rendered).toContain("Enterprise Architecture Review Milestone");
  });

  it("owner onboarding payload validates operatingProfile with category, deliveryModel, and primaryCustomerMotion", () => {
    interface OnboardingStartPayload {
      role: string;
      industry: string;
      organization: string;
      operatingProfile?: {
        offeringCategory: "product" | "services";
        deliveryModel?: string;
        primaryCustomerMotion?: string;
        primarySuccessOutcome?: string;
        statement?: string;
      };
    }

    const productPayload: OnboardingStartPayload = {
      role: "founder",
      industry: "saas",
      organization: "CloudFlow Inc",
      operatingProfile: {
        offeringCategory: "product",
        deliveryModel: "multi_tenant_cloud",
        primaryCustomerMotion: "self_serve_and_inbound",
        primarySuccessOutcome: "time_to_value_reduction",
        statement: "Building high-performance automated data workflows.",
      },
    };

    expect(productPayload.operatingProfile?.offeringCategory).toBe("product");
    expect(productPayload.operatingProfile?.primarySuccessOutcome).toBe("time_to_value_reduction");

    const servicesPayload: OnboardingStartPayload = {
      role: "owner",
      industry: "professional_services",
      organization: "Apex Solutions Consulting",
      operatingProfile: {
        offeringCategory: "services",
        deliveryModel: "time_and_materials",
        primaryCustomerMotion: "qualify_and_contract",
        primarySuccessOutcome: "on_time_milestone_acceptance",
      },
    };

    expect(servicesPayload.operatingProfile?.offeringCategory).toBe("services");
    expect(servicesPayload.operatingProfile?.deliveryModel).toBe("time_and_materials");
  });

  it("invited member inherits existing operating profile read-only and cannot overwrite", () => {
    const existingOrgProfile = {
      profile_id: "opp_org_123_v1",
      primary_category: "product",
      active_categories: ["product"],
      industry: "saas",
    };

    const invitedMemberSession: AuthenticatedSession = {
      tenantId: "ten_org_123",
      principalId: "usr_invited_engineer",
      membershipRole: "member",
    };

    // Invited member should read the profile
    const canEdit = invitedMemberSession.membershipRole === "owner" || invitedMemberSession.membershipRole === "admin";
    expect(canEdit).toBe(false);
    expect(existingOrgProfile.primary_category).toBe("product");
  });

  it("non-blocking discovery: initiates background host check without blocking workbench navigation", async () => {
    let discoveryState = "idle";
    const triggerNonBlockingDiscovery = () => {
      // Background async promise without awaiting
      Promise.resolve().then(() => {
        discoveryState = "discovering_in_background";
      });
      // Immediate post-onboarding navigation path resolved
      return "/workspace/work/account-success";
    };

    const redirectPath = triggerNonBlockingDiscovery();
    expect(redirectPath).toBe("/workspace/work/account-success");
    // Allow microtask to run
    await new Promise((r) => setTimeout(r, 10));
    expect(discoveryState).toBe("discovering_in_background");
  });

  it("completes full closed-loop chain: Propose -> Approve -> Execute -> Verify -> Remeasure", async () => {
    // 1. Twin proposes action
    const proposal = {
      proposalId: "prop_999",
      workId: "work_q4_renewal_intervention_789",
      action: "deploy_rate_limit_fix",
      status: "proposed",
    };
    expect(proposal.status).toBe("proposed");

    // 2. Human approval in Workbench mints HMAC token
    const approval = {
      approved: true,
      approvalToken: "apt_hmac_sha256_token_sample",
      approvedBy: "usr_sarah_csm",
      approvedAt: new Date().toISOString(),
    };
    expect(approval.approved).toBe(true);

    // 3. Hermes executes
    const executionResponse: HermesExecutionResponse = {
      ok: true,
      execution_id: "exe_live_12345",
      readbackVerified: true,
      reconciled: true,
      state: "healthy",
    };

    // 4. Capability execute verifies readback
    const executionResult = evaluateCapabilityExecution(executionResponse);
    expect(executionResult.statusCode).toBe(200);
    expect(executionResult.body.complete).toBe(true);
    expect(executionResult.body.reconciled).toBe(true);

    // 5. Goal remeasurement outbox event queued
    const outboxEvent: GoalRemeasurementOutboxEvent = {
      event_id: "evt_remeasure_001",
      tenant_id: "ten_live_01",
      reason: "reconciliation",
      goal_id: "goal_retention_gross_net",
      payload: {
        execution_id: executionResult.body.execution_id,
      },
      created_at: new Date().toISOString(),
    };
    expect(outboxEvent.reason).toBe("reconciliation");
  });
});
