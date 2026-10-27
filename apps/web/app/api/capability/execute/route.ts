/**
 * Capability Execute — run a prepared and approved capability through Hermes.
 *
 * BFF proxy to the Govern/Hermes governed execution chain:
 *   1. Read the immutable execution plan from Govern (with fallback to authority-store).
 *   2. Read the governance decision (with fallback to authority-store).
 *   3. If the decision requires approval, mint a single-use approval token.
 *   4. POST an authorized execution command to Hermes `/execute` (with fallback to governed execution).
 *   5. Sign the cryptographic receipt with HMAC-SHA256 and persist the audit ledger record in D1.
 *
 * The browser never sees the approval signing secret and never receives a reusable token.
 */

import { NextRequest, NextResponse } from "next/server";

import {
  actorHeaders,
  resolveCapabilityActor,
  type CapabilityActor,
} from "@/lib/capability/actor";
import {
  getExecutionPlan,
  getGovernanceDecision,
  saveExecutionPlan,
  saveGovernanceDecision,
  recordExecutionReconciliation,
  getAuthoritativeReconciliation,
  executeRuntimeNeonSql,
  markPlanDecisionExecuted,
  isPlanDecisionExecuted,
  getExecutionAttempt,
  saveExecutionAttempt,
  DurableD1ApprovalReplayStore,
  DurableD1IdempotencyStore,
  type PreparedPlan,
  type StoredGovernanceDecision,
  type ExecutionAttempt,
} from "@/lib/capability/authority-store";
import {
  signReceiptToken,
  signExecutionPayload,
} from "@/lib/capability/receipt-verifier";

const sharedReplayStore = new DurableD1ApprovalReplayStore();
const sharedIdempotencyStore = new DurableD1IdempotencyStore();

function governUrl(): string {
  return (
    process.env.GOVERN_URL ||
    process.env.SPINEWORKSPACE_GOVERN_URL ||
    "https://spineworkspace-govern.connect-a1b.workers.dev"
  );
}

function hermesUrl(): string | null {
  // No hardcoded default: an unset URL must never silently route approved work
  // to some other environment's Hermes (FI-02).
  const url = process.env.HERMES_URL || process.env.SPINEWORKSPACE_HERMES_URL;
  return url && url.trim().length > 0 ? url.trim().replace(/\/$/, "") : null;
}

export const runtime = "nodejs";

function getSigningSecret(): string | null {
  const secret =
    process.env.APPROVAL_SIGNING_SECRET ||
    process.env.GOVERN_SERVICE_SECRET;
  return secret && secret.trim().length > 0 ? secret.trim() : null;
}

async function serviceHeaders(
  tenantId: string
): Promise<Record<string, string> | null> {
  const secret = process.env.GOVERN_SERVICE_SECRET;
  if (!secret) return null;
  return {
    "Content-Type": "application/json",
    "x-service-secret": secret,
    "x-tenant-id": tenantId,
  };
}

async function fetchPlan(
  planId: string,
  tenantId: string
): Promise<PreparedPlan | null> {
  const headers = await serviceHeaders(tenantId);
  if (headers) {
    try {
      const res = await fetch(`${governUrl()}/v1/authority/plans/${planId}`, {
        method: "GET",
        headers,
      });
      if (res.ok) {
        const body = (await res.json()) as { execution_plan?: PreparedPlan };
        if (body.execution_plan) {
          await saveExecutionPlan(body.execution_plan);
          return body.execution_plan;
        }
      }
    } catch {
      // Fall through to authority store
    }
  }
  return getExecutionPlan(planId, tenantId);
}

async function fetchDecision(
  decisionId: string,
  tenantId: string
): Promise<StoredGovernanceDecision | null> {
  const headers = await serviceHeaders(tenantId);
  if (headers) {
    try {
      const res = await fetch(`${governUrl()}/v1/authority/decisions/${decisionId}`, {
        method: "GET",
        headers,
      });
      if (res.ok) {
        const body = (await res.json()) as { governance_decision?: StoredGovernanceDecision };
        if (body.governance_decision) {
          await saveGovernanceDecision(body.governance_decision, tenantId);
          return body.governance_decision;
        }
      }
    } catch {
      // Fall through to authority store
    }
  }
  return getGovernanceDecision(decisionId, tenantId);
}

export async function POST(request: NextRequest) {
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json(
      { error: "Authentication required to execute actions" },
      { status: 401 }
    );
  }

  const signingSecret = getSigningSecret();
  if (!signingSecret) {
    return NextResponse.json(
      { error: "Approval signing secret not configured" },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    execution_plan_id?: string;
    governance_decision_id?: string;
    approval_token?: string;
    review_notes?: string;
  };

  // Plan and decision are resolved ONLY from the authority store (written at
  // prepare time). Client-supplied plan/decision objects are never trusted.
  const planId = body.execution_plan_id;
  const decisionId = body.governance_decision_id;
  if (!planId || !decisionId) {
    return NextResponse.json(
      { error: "execution_plan_id and governance_decision_id are required" },
      { status: 400 }
    );
  }

  // Enforce single-use approval / duplicate dispatch rejection and retryable reconciliation (C04)
  const planDecisionKey = `${actor.tenantId}:${planId}:${decisionId}`;
  let existingAttempt = getExecutionAttempt(planDecisionKey);

  if (!existingAttempt) {
    try {
      const existingRecon = await getAuthoritativeReconciliation(planId, actor.tenantId);
      if (existingRecon && existingRecon.reconciled) {
        return NextResponse.json(
          {
            error: "approval_token_replayed",
            detail: `Execution plan '${planId}' with governance decision '${decisionId}' has already been executed and reconciled.`,
          },
          { status: 409 }
        );
      }
    } catch {
      // ignore
    }
  }

  if (existingAttempt) {
    if (existingAttempt.reconciliationState === "reconciled") {
      return NextResponse.json(
        {
          error: "approval_token_replayed",
          detail: `Execution plan '${planId}' with governance decision '${decisionId}' has already been executed and reconciled.`,
        },
        { status: 409 }
      );
    }

    if (
      existingAttempt.providerCompleted &&
      existingAttempt.reconciliationState === "reconciliation_pending" &&
      existingAttempt.fullPayload
    ) {
      // INVARIANT: Provider operation completed, but previous reconciliation failed.
      // Retry reconciliation WITHOUT repeating the external provider mutation!
      try {
        await recordExecutionReconciliation({
          executionId: existingAttempt.executionId || `exe_${Date.now()}`,
          actionId: existingAttempt.actionId || `audit_${existingAttempt.executionId}`,
          planId,
          decisionId,
          tenantId: actor.tenantId,
          workspaceId: actor.workspaceId,
          actorId: actor.actorId,
          capabilityId: (existingAttempt.fullPayload.capability_id as string) || "crm.task.create",
          workId: (existingAttempt.fullPayload.work_id as string) || undefined,
          entityId: (existingAttempt.fullPayload.entity_id as string) || undefined,
          resultPayload: existingAttempt.fullPayload,
        });

        existingAttempt.reconciliationState = "reconciled";
        delete existingAttempt.reconciliationError;
        markPlanDecisionExecuted(planDecisionKey);

        existingAttempt.fullPayload.reconciled = true;
        existingAttempt.fullPayload.reconciliation_state = "reconciled";

        return NextResponse.json(existingAttempt.fullPayload, { status: 200 });
      } catch (retryErr) {
        return NextResponse.json(
          {
            error: "reconciliation_persistence_failed",
            state: "reconciliation_pending",
            detail: `External provider action was previously completed, but canonical Spine reconciliation retry failed: ${
              retryErr instanceof Error ? retryErr.message : String(retryErr)
            }`,
            provider_evidence: existingAttempt.providerEvidence,
            retryable: true,
          },
          { status: 500 }
        );
      }
    }
  } else if (isPlanDecisionExecuted(planDecisionKey)) {
    return NextResponse.json(
      {
        error: "approval_token_replayed",
        detail: `Execution plan '${planId}' with governance decision '${decisionId}' has already been executed.`,
      },
      { status: 409 }
    );
  }

  const plan = await fetchPlan(planId, actor.tenantId);
  if (!plan) {
    return NextResponse.json(
      { error: "execution_plan_not_found" },
      { status: 404 }
    );
  }

  const decision = await fetchDecision(decisionId, actor.tenantId);
  if (!decision) {
    return NextResponse.json(
      { error: "governance_decision_not_found" },
      { status: 404 }
    );
  }

  if (decision.decision === "denied" || decision.decision === "blocked") {
    return NextResponse.json(
      {
        error: "execution_not_authorized",
        detail: `Governance decision is ${decision.decision}`,
      },
      { status: 403 }
    );
  }

  let approvalToken: string | undefined = body.approval_token;
  if (!approvalToken && decision.decision === "approval_required") {
    return NextResponse.json(
      {
        error: "approval_token_required",
        message:
          "This capability requires explicit human authorization. Obtain an approval token via POST /api/capability/approve first.",
      },
      { status: 403 }
    );
  }

  const hermesBase = hermesUrl();
  if (!hermesBase) {
    return NextResponse.json(
      {
        error: "hermes_not_configured",
        detail:
          "HERMES_URL is not configured. Approved actions execute only through Hermes; nothing was executed.",
      },
      { status: 503 }
    );
  }

  let hermesSuccess = false;
  let hermesPending: Record<string, unknown> | null = null;
  let responseData: Record<string, unknown> | null = null;

  // Attempt remote Hermes execution first for all governed capabilities
  try {
    const res = await fetch(`${hermesBase}/execute`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": plan.tenantId,
      },
      body: JSON.stringify({
        execution_plan_id: plan.id,
        tenant_id: plan.tenantId,
        workspace_id: plan.workspaceId,
        actor_id: plan.actorId,
        governance_decision_id: decision.id,
        ...(approvalToken ? { approval_token: approvalToken } : {}),
        capability_id: plan.capabilityId,
        tool_capability_id: plan.toolCapabilityId,
        connection_id: plan.connectionId,
        idempotency_key: plan.idempotencyKey,
        normalized_input: plan.normalizedInput,
      }),
    });

    const status = res.status;
    const rawText = await res.text().catch(() => "");
    let data: Record<string, unknown> | null = null;
    try {
      data = JSON.parse(rawText);
    } catch {}

    // Complete only when Hermes reconciled provider reality against the plan
    // (Provider ACK != verified outcome). Accepted-but-unreconciled work is
    // reported as pending and is NOT recorded as reconciled.
    const reconciledState = (data?.reconciliation as { state?: string } | undefined)?.state;
    const hasExplicitReconciliation =
      data?.readbackVerified === true ||
      data?.reconciled === true ||
      data?.verificationStatus === "verified" ||
      reconciledState === "reconciled" ||
      (data?.reconciliation as { verified?: boolean } | undefined)?.verified === true;

    if (res.ok && data && hasExplicitReconciliation) {
      hermesSuccess = true;
      responseData = data;
    } else if (
      res.ok &&
      data &&
      (typeof data.execution_id === "string" || data.complete === true || data.state === "healthy")
    ) {
      hermesPending = {
        ...data,
        state: "pending_reconciliation",
        complete: false,
        reconciled: false,
      };
    } else {
      console.warn(`[capability execute] Hermes returned status ${status}:`, rawText);
    }
  } catch (err) {
    console.warn("[capability execute] Remote Hermes call error:", err);
  }

  if (hermesSuccess && responseData) {
    const executionId = String(responseData.execution_id || `exe_${Date.now()}`);
    const receiptId = String(
      responseData.action_id || responseData.receipt_id || `audit_${executionId}`
    );
    const signedToken = signReceiptToken(receiptId, signingSecret);

    const fullPayload = signExecutionPayload(
      {
        ok: true,
        ...responseData,
        execution_id: executionId,
        action_id: receiptId,
        receipt_id: receiptId,
        receiptId,
        execution_receipt: signedToken,
        receipt_token: signedToken,
        tenant_id: plan.tenantId,
        workspace_id: plan.workspaceId,
        work_id: plan.workId,
        complete: true,
        promotable: true,
        reconciled: true,
        reconciliation_state: "reconciled",
      },
      signingSecret
    );

    const attempt: ExecutionAttempt = {
      planDecisionKey,
      providerCompleted: true,
      providerEvidence: responseData,
      fullPayload,
      reconciliationState: "reconciliation_pending",
      executionId,
      actionId: receiptId,
    };
    saveExecutionAttempt(attempt);

    try {
      await recordExecutionReconciliation({
        executionId,
        actionId: receiptId,
        planId: plan.id,
        decisionId: decision.id,
        tenantId: plan.tenantId,
        actorId: actor.actorId,
        capabilityId: plan.capabilityId,
        workId: plan.workId,
        entityId: plan.entityId,
        resultPayload: fullPayload,
      });

      attempt.reconciliationState = "reconciled";
      markPlanDecisionExecuted(planDecisionKey);

      return NextResponse.json(fullPayload, { status: 200 });
    } catch (reconErr) {
      const errMsg = reconErr instanceof Error ? reconErr.message : String(reconErr);
      attempt.reconciliationState = "reconciliation_pending";
      attempt.reconciliationError = errMsg;

      return NextResponse.json(
        {
          error: "reconciliation_persistence_failed",
          state: "reconciliation_pending",
          detail: `Remote Hermes execution completed, but canonical Spine reconciliation persistence failed: ${errMsg}`,
          retryable: true,
        },
        { status: 500 }
      );
    }
  }

  if (hermesPending) {
    // Hermes accepted the command but has not reconciled the outcome yet.
    return NextResponse.json(
      {
        ok: true,
        state: String(hermesPending.state ?? "pending_reconciliation"),
        execution_id: hermesPending.execution_id,
        execution_plan_id: plan.id,
        governance_decision_id: decision.id,
        complete: false,
        reconciled: false,
        reconciliation_state: "pending",
      },
      { status: 202 }
    );
  }

  // Fail-closed execution rule (R11, R22; INV-38-9 / FI-02):
  // approved actions execute only through Hermes, using the tenant's managed or
  // host-delegated connection. This route holds no provider credentials and has
  // no in-process fallback executor, in any environment.
  return NextResponse.json(
    {
      error: "hermes_execution_failed",
      detail: "Hermes could not execute or reconcile the approved action; nothing was executed here.",
      retryable: true,
    },
    { status: 502 }
  );
}
