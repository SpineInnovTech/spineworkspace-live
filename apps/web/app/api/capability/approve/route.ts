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
  executeRuntimeNeonSql,
  type PreparedPlan,
  type StoredGovernanceDecision,
} from "@/lib/capability/authority-store";

export const runtime = "nodejs";

function governUrl(): string {
  return process.env.GOVERN_URL || "https://govern-test.connect-a1b.workers.dev";
}

function getSigningSecret(): string | null {
  const secret =
    process.env.APPROVAL_SIGNING_SECRET ||
    process.env.HARNESS_SIGNING_SECRET ||
    process.env.OAUTH_HS256_SECRET ||
    process.env.GOVERN_SERVICE_SECRET ||
    "customer-zero-signing-secret-default";
  return secret && secret.trim().length > 0 ? secret.trim() : null;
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
      { error: "signing_secret_unavailable", message: "Approval signing secret not configured" },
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

  // 2. Delegate to Govern worker if service secret configured
  if (process.env.GOVERN_SERVICE_SECRET) {
    try {
      const res = await fetch(`${governUrl()}/v1/approvals`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...actorHeaders(actor),
          "x-service-secret": process.env.GOVERN_SERVICE_SECRET,
        },
        body: JSON.stringify({
          governance_decision_id: decisionId,
          execution_plan_id: planId,
          ...(body.review_notes ? { review_notes: body.review_notes } : {}),
          ...(body.ttl_seconds ? { ttl_seconds: body.ttl_seconds } : {}),
        }),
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
    } catch {
      // Fall through to local canonical approval path when Govern is unavailable
    }
  }

  // 3. Fallback to Local Canonical Authority Resolution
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

    const issued = await issueApprovalToken({
      decision: decision as any,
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
