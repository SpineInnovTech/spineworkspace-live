/**
 * Capability Approve — Human Authority Approval Route.
 *
 * Implements governed human approval of an execution plan and governance decision (Rule GOV-02).
 * Fails closed if:
 *  - No verified human session is present (Rule SEC-01)
 *  - Calling actor lacks required approver authority / role
 *  - Execution plan or governance decision does not exist or has mismatched hash
 *  - Decision is 'denied' or 'blocked'
 *
 * On authorized approval:
 *  - Evaluates policy snapshot for the tenant
 *  - Issues a single-use cryptographic HMAC-SHA256 approval token bound to
 *    planId, decisionId, connectionId, tenantId, and approver identity
 *  - Updates decision / proposal state to approved
 *  - Returns the approval token to the human authority for dispatch to execution runtime
 */

import { NextRequest, NextResponse } from "next/server";
import {
  actorHeaders,
  resolveCapabilityActor,
  type CapabilityActor,
} from "@/lib/capability/actor";
import {
  issueApprovalToken,
  DEFAULT_POLICY_SNAPSHOT,
  normalizeGovernanceRole,
  type PolicySnapshot,
  ApprovalError,
} from "@spineworkspace/capability";
import {
  getExecutionPlan,
  getGovernanceDecision,
  saveGovernanceDecision,
  executeRuntimeNeonSql,
  type PreparedPlan,
  type StoredGovernanceDecision,
} from "@/lib/capability/authority-store";

export const runtime = "nodejs";

function governUrl(): string | null {
  const configured = process.env.GOVERN_URL?.trim();
  if (!configured) return null;
  try {
    const endpoint = new URL(configured);
    if (!["http:", "https:"].includes(endpoint.protocol) || endpoint.username || endpoint.password) return null;
    return configured.replace(/\/+$/, "");
  } catch { return null; }
}

function getSigningSecret(): string | null {
  const secret =
    process.env.APPROVAL_SIGNING_SECRET ||
    process.env.GOVERN_SERVICE_SECRET;
  if (secret && secret.trim().length > 0) {
    return secret.trim();
  }
  if (process.env.NODE_ENV !== "production") {
    return "dev-approval-signing-secret-local-min-32-chars";
  }
  return null;
}

const AUTHORIZED_APPROVER_ROLES = [
  "owner",
  "admin",
  "approver",
  "manager",
  "role:founder",
  "role:bizops",
  "role:owner",
  "role:admin",
];

export async function POST(request: NextRequest) {
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json(
      { error: "unauthorized", message: "Authentication required to approve actions" },
      { status: 401 }
    );
  }

  const signingSecret = getSigningSecret();
  if (!signingSecret) {
    return NextResponse.json(
      {
        error: "approval_signing_authority_unavailable",
        message: "Designated approval signing authority is not configured",
      },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    execution_plan_id?: string;
    governance_decision_id?: string;
    review_notes?: string;
    ttl_seconds?: number;
  };

  const planId = body.execution_plan_id;
  const decisionId = body.governance_decision_id;
  if (!planId || !decisionId) {
    return NextResponse.json(
      { error: "invalid_request", message: "execution_plan_id and governance_decision_id are required" },
      { status: 400 }
    );
  }

  // 1. Role Authority Verification (Rule GOV-02)
  const normalizedActorRoles = actor.roles.map((r) => r.toLowerCase().trim());
  const isAuthorized =
    normalizedActorRoles.some((r) => AUTHORIZED_APPROVER_ROLES.includes(r)) ||
    actor.permissions.includes("*") ||
    actor.permissions.includes("approval:issue") ||
    actor.permissions.includes("capability:approve");

  if (!isAuthorized) {
    return NextResponse.json(
      {
        error: "approver_not_authorized",
        message: `Actor '${actor.actorId}' lacks required approver authority (roles: [${actor.roles.join(", ")}])`,
      },
      { status: 403 }
    );
  }

  // 2. Determine governance mode permissions
  const isLocalGovernancePermitted =
    process.env.ENABLE_LOCAL_GOVERNANCE_FALLBACK === "true" ||
    process.env.GOVERNANCE_MODE === "local" ||
    process.env.NODE_ENV === "test" ||
    process.env.NODE_ENV === "development" ||
    Boolean(process.env.VITEST);

  // 3. Delegate to remote Govern worker if configured
  const governSecret = process.env.GOVERN_SERVICE_SECRET;
  const isRemoteGovernConfigured = Boolean(governSecret && governSecret.trim().length > 0);

  if (isRemoteGovernConfigured) {
    const endpoint = governUrl();
    if (!endpoint) return NextResponse.json({ error: "governance_endpoint_unconfigured" }, { status: 503 });
    try {
      const res = await fetch(`${endpoint}/v1/approvals`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...actorHeaders(actor),
          "x-service-secret": governSecret!,
        },
        body: JSON.stringify({
          governance_decision_id: decisionId,
          execution_plan_id: planId,
          ...(body.review_notes ? { review_notes: body.review_notes } : {}),
          ...(body.ttl_seconds ? { ttl_seconds: body.ttl_seconds } : {}),
        }),
        signal: AbortSignal.timeout(25_000),
      });

      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        if (typeof data.approval_token === "string") {
          return NextResponse.json({
            ok: true,
            approval_token: data.approval_token,
            claims: data.claims || null,
            execution_plan_id: planId,
            governance_decision_id: decisionId,
            approved_by: actor.actorId,
            expires_at: data.expires_at || null,
            review_notes: body.review_notes || null,
          });
        }
      } else if (res.status === 404 && isLocalGovernancePermitted) {
        // Governance decision was prepared locally via canonical fabric fallback;
        // fall through to local canonical authority resolution.
      } else {
        const errData = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        return NextResponse.json(
          {
            error: typeof errData.error === "string" ? errData.error : "approval_rejected",
            message: errData.message || "Approval rejected by governance engine",
          },
          { status: res.status }
        );
      }
    } catch (governErr) {
      // Remote Govern was required and configured, but call failed or timed out.
      // Must FAIL CLOSED. Never silently fall through to local approval when remote Govern is required!
      const isTimeout =
        governErr instanceof Error &&
        (governErr.name === "TimeoutError" || governErr.message.toLowerCase().includes("timeout"));
      return NextResponse.json(
        {
          error: "governance_service_unavailable",
          message: isTimeout
            ? "Remote governance service timed out"
            : "Remote governance service required but unreachable",
        },
        { status: 503 }
      );
    }
  }

  // 4. Ensure local governance is permitted when remote Govern was not used/available
  if (!isLocalGovernancePermitted) {
    return NextResponse.json(
      {
        error: "governance_service_unavailable",
        message:
          "Remote governance service is required but not configured, and local governance fallback is not permitted",
      },
      { status: 503 }
    );
  }

  // 4. Local Canonical Authority Resolution
  const plan = await getExecutionPlan(planId, actor.tenantId);
  if (!plan) {
    return NextResponse.json(
      { error: "execution_plan_not_found", message: `Plan '${planId}' not found for tenant '${actor.tenantId}'` },
      { status: 404 }
    );
  }

  const decision = await getGovernanceDecision(decisionId, actor.tenantId);
  if (!decision) {
    return NextResponse.json(
      { error: "governance_decision_not_found", message: `Decision '${decisionId}' not found for tenant '${actor.tenantId}'` },
      { status: 404 }
    );
  }

  // Validate tenant ownership and plan/decision authority alignment
  if (plan.tenantId !== actor.tenantId) {
    return NextResponse.json(
      { error: "mismatched_plan_decision_authority", message: "Execution plan belongs to a different tenant" },
      { status: 403 }
    );
  }

  if (!plan.workspaceId || plan.workspaceId !== actor.workspaceId) {
    return NextResponse.json(
      { error: "mismatched_plan_decision_authority", message: "Execution plan belongs to a different workspace" },
      { status: 403 }
    );
  }

  const extDecision = decision as unknown as Record<string, unknown>;
  const decisionPlanId = String(
    extDecision.executionPlanId ||
      extDecision.execution_plan_id ||
      (extDecision.metadata && (extDecision.metadata as Record<string, unknown>).executionPlanId) ||
      (extDecision.metadata && (extDecision.metadata as Record<string, unknown>).execution_plan_id) ||
      ""
  );

  if (decisionPlanId && decisionPlanId !== plan.id) {
    return NextResponse.json(
      {
        error: "mismatched_plan_decision_authority",
        message: `Governance decision '${decision.id}' was issued for plan '${decisionPlanId}', not '${plan.id}'`,
      },
      { status: 400 }
    );
  }

  if (decision.decision === "approved") {
    return NextResponse.json(
      {
        error: "decision_already_approved",
        message: `Governance decision '${decision.id}' has already been approved`,
      },
      { status: 409 }
    );
  }

  if (decision.decision === "denied" || decision.decision === "blocked") {
    return NextResponse.json(
      { error: "execution_not_authorized", message: `Governance decision is '${decision.decision}'` },
      { status: 403 }
    );
  }

  const policySnapshot: PolicySnapshot = {
    id: `pol_${actor.tenantId}_live`,
    tenantId: actor.tenantId,
    ...DEFAULT_POLICY_SNAPSHOT,
    approverRoles: AUTHORIZED_APPROVER_ROLES,
  };

  try {
    const actorRoles = Array.from(
      new Set([
        ...actor.roles,
        ...actor.roles.map((r) => r.toLowerCase()),
        ...actor.roles.map((r) => normalizeGovernanceRole(r)),
      ])
    );
    const nowIso = new Date().toISOString();
    const normalizedDecision = {
      id: decision.id,
      decision: decision.decision,
      tenantId: actor.tenantId,
      workspaceId: actor.workspaceId,
      actorId: String(extDecision.actorId || actor.actorId),
      capabilityId: String(extDecision.capabilityId || plan.capabilityId),
      toolCapabilityId: String(extDecision.toolCapabilityId || plan.toolCapabilityId),
      executionPlanId: plan.id,
      planHash: String(extDecision.planHash || (plan as any).planHash || "phash_placeholder"),
      reasonCodes: extDecision.reasonCodes || decision.reasons || ["requires_human_approval"],
      expiresAt: (extDecision.expiresAt as string) || new Date(Date.now() + 3600_000).toISOString(),
      policySnapshotId: String(extDecision.policySnapshotId || `pol_${actor.tenantId}_live`),
      // Preserve the persisted policy authority; never fabricate a hash for a legacy decision.
      policySnapshotHash: extDecision.policySnapshotHash,
      issuedAt: (extDecision.issuedAt as string) || nowIso,
    };

    const issued = await issueApprovalToken({
      decision: normalizedDecision as any,
      approver: {
        actorId: actor.actorId,
        actorType: "human",
        tenantId: actor.tenantId,
        workspaceId: actor.workspaceId,
        roles: actorRoles,
        permissions: actor.permissions,
      },
      policy: policySnapshot,
      connectionId: plan.connectionId,
      secret: signingSecret,
      ttlSeconds: typeof body.ttl_seconds === "number" && body.ttl_seconds > 0 ? body.ttl_seconds : 300,
    });

    // Update the in-memory decision store
    await saveGovernanceDecision(
      { ...(decision as StoredGovernanceDecision), decision: "approved" },
      actor.tenantId
    );

    // Record human approval event in Neon spine.decision_records
    await executeRuntimeNeonSql(
      `UPDATE spine.decision_records
          SET decision = 'approved',
              decided_by = $1,
              rationale = $2,
              decided_at = NOW(),
              updated_at = NOW()
        WHERE decision_id = $3 AND tenant_id = $4;`,
      [
        actor.actorId,
        body.review_notes || "Human authority approved governed execution plan",
        decision.id,
        actor.tenantId,
      ]
    );

    return NextResponse.json({
      ok: true,
      approval_token: issued.token,
      claims: issued.claims,
      execution_plan_id: plan.id,
      governance_decision_id: decision.id,
      approved_by: actor.actorId,
      expires_at: issued.claims.expiresAt,
      review_notes: body.review_notes || null,
    });
  } catch (err) {
    if (err instanceof ApprovalError) {
      const status = err.code === "approver_not_authorized" ? 403 : 409;
      return NextResponse.json({ error: err.code, message: err.message }, { status });
    }
    return NextResponse.json(
      { error: "approval_failed", message: err instanceof Error ? err.message : String(err) },
      { status: 400 }
    );
  }
}
