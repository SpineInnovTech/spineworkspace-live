/**
 * Capability Prepare — emit a CapabilityIntent and get an execution plan +
 * governance decision back.
 *
 * BFF proxy to the Govern worker's `POST /v1/capability/prepare`.
 * `x-actor-id` is injected server-side from the authenticated session and
 * signed onboarding cookie — a client-supplied actor is never trusted,
 * because governance decisions are meaningless if the actor is self-declared.
 * `origin` is pinned to "workbench"; callers cannot claim to be the twin
 * or an automation.
 *
 * When Govern is unavailable or degraded, falls back to the canonical CapabilityFabric
 * with createCanonicalRegistry, storing the immutable plan and governance decision
 * in the authority store for subsequent execution and audit reconciliation.
 */

import { NextRequest, NextResponse } from "next/server";

import {
  actorHeaders,
  resolveCapabilityActor,
  type CapabilityActor,
} from "@/lib/capability/actor";
import {
  createCanonicalRegistry,
  CapabilityFabric,
  StaticConnectionLookup,
  StaticPolicySource,
  localGovernancePolicySnapshot,
  isHealthy,
  type Connection,
  type ExpectedEffectDraft,
} from "@spineworkspace/capability";
import {
  saveExecutionPlan,
  saveGovernanceDecision,
  fetchAuthoritativeConnection,
  resolveNeonConnectionString,
} from "@/lib/capability/authority-store";

function governUrl(): string | null {
  const configured = process.env.GOVERN_URL?.trim();
  if (!configured) return null;
  try {
    const endpoint = new URL(configured);
    if (!["http:", "https:"].includes(endpoint.protocol) || endpoint.username || endpoint.password) return null;
    return configured.replace(/\/+$/, "");
  } catch { return null; }
}

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json(
      { error: "Authentication required to prepare actions" },
      { status: 401 }
    );
  }

  // Never substitute another secret (e.g. the approval signing secret) for the
  // Govern service secret. Without it, skip remote Govern and use the canonical
  // in-process CapabilityFabric path.
  const secret = process.env.GOVERN_SERVICE_SECRET || null;

  const body = (await request.json().catch(() => ({}))) as {
    capability_id?: string;
    input?: Record<string, unknown>;
    connection_id?: string;
    preferred_provider?: string;
    expected_effects?: {
      description: string;
      targetId?: string;
      assertions?: Record<string, unknown>;
    }[];
    evidence?: { id: string; kind: string; capturedAt: string; summary?: string; uri?: string }[];
    correlation_id?: string;
    work_id?: string;
    entity_id?: string;
    entity_type?: string;
    idempotency_key?: string;
  };

  if (
    !body.capability_id ||
    !Array.isArray(body.expected_effects) ||
    body.expected_effects.length === 0
  ) {
    return NextResponse.json(
      { error: "capability_id and at least one expected_effect are required" },
      { status: 400 }
    );
  }

  const endpoint = governUrl();
  if (secret && !endpoint) return NextResponse.json({ error: "governance_endpoint_unconfigured" }, { status: 503 });

  let governFailed = false;
  let governData: Record<string, unknown> | null = null;
  let governStatus = 502;

  try {
    if (!secret) {
      throw new Error("GOVERN_SERVICE_SECRET not configured; using canonical fabric path");
    }
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...actorHeaders(actor),
      ...(body.correlation_id ? { "x-correlation-id": body.correlation_id } : {}),
      "x-service-secret": secret,
    };
    const response = await fetch(`${endpoint}/v1/capability/prepare`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        capability_id: body.capability_id,
        input: body.input ?? {},
        connection_id: body.connection_id,
        preferred_provider: body.preferred_provider,
        expected_effects: body.expected_effects,
        evidence: body.evidence ?? [],
        origin: "workbench",
        work_id: body.work_id,
        entity_id: body.entity_id,
        entity_type: body.entity_type,
        correlation_id: body.correlation_id,
        idempotency_key: body.idempotency_key,
      }),
    });

    governStatus = response.status;
    governData = (await response.json().catch(() => ({
      error: "Govern returned non-JSON",
    }))) as Record<string, unknown>;

    const result = governData?.result as Record<string, unknown> | undefined;
    const error = result?.error as Record<string, unknown> | undefined;
    const decision = governData?.governance_decision as Record<string, unknown> | undefined;
    // An authority refusal is final. Trying the local fabric after it could
    // select another provider, or hide the refusal behind a storage error.
    if (response.status === 401 || response.status === 403
      || error?.code === "authorization_denied"
      || (Array.isArray(result?.reasonCodes) && result.reasonCodes.includes("actor_missing_permission"))
      || decision?.decision === "denied" || decision?.decision === "blocked") {
      return NextResponse.json(governData, { status: response.status });
    }

    const remotePlan = governData?.execution_plan as Record<string, unknown> | undefined;
    const providerMismatch =
      body.preferred_provider === "github" &&
      remotePlan?.toolCapabilityId !== "github.issue.create@1";

    if (
      response.ok &&
      governData?.execution_plan &&
      governData?.governance_decision &&
      !providerMismatch
    ) {
      await saveExecutionPlan(governData.execution_plan as any);
      await saveGovernanceDecision(governData.governance_decision as any, actor.tenantId);
      return NextResponse.json(
        {
          ...governData,
          ok: true,
          plan: governData.execution_plan,
          decision: governData.governance_decision,
        },
        { status: response.status }
      );
    } else {
      governFailed = true;
    }
  } catch (error) {
    console.warn("[capability prepare] Remote Govern call failed, evaluating canonical fabric fallback:", error);
    governFailed = true;
  }

  // Canonical CapabilityFabric fallback
  if (governFailed) {
    try {
      const defaultProvider = body.capability_id?.startsWith("email.")
        ? "gmail"
        : body.capability_id === "crm.task.create"
        ? "github"
        : "google-workspace";
      const authConn = await fetchAuthoritativeConnection(
        actor.tenantId,
        body.preferred_provider || defaultProvider,
        body.connection_id
      );

      if (!authConn && !resolveNeonConnectionString()) {
        return NextResponse.json(
          {
            error: "spine_store_unavailable",
            detail: "No spine database is configured for this deployment; connections cannot be resolved.",
          },
          { status: 503 }
        );
      }

      if (!authConn) {
        return NextResponse.json(
          {
            error: "connection_unavailable",
            detail: `No healthy connection with valid granted scopes found for tenant ${actor.tenantId}`,
          },
          { status: 409 }
        );
      }

      // Verify that the connection has required scopes for the capability
      const requiredScope =
        body.capability_id === "email.send"
          ? "https://www.googleapis.com/auth/gmail.send"
          : body.capability_id === "email.thread.read"
          ? "https://www.googleapis.com/auth/gmail.readonly"
          : body.capability_id === "crm.task.create" &&
            (body.preferred_provider === "github" || authConn.provider === "github")
          ? "repo"
          : null;

      if (requiredScope && !authConn.grantedScopes.includes(requiredScope)) {
        return NextResponse.json(
          {
            error: "insufficient_connection_scopes",
            detail: `Connection ${authConn.id} does not possess required scope ${requiredScope}`,
          },
          { status: 409 }
        );
      }

      const candidateConnection: Connection = {
        id: authConn.id,
        tenantId: actor.tenantId,
        workspaceId: actor.workspaceId,
        connectorId: authConn.connectorId,
        provider: authConn.provider,
        connectionType: authConn.connectionType,
        status: authConn.status,
        grantedScopes: authConn.grantedScopes,
      };

      const registry = createCanonicalRegistry();

      const policySnapshot = localGovernancePolicySnapshot(actor.tenantId);

      const fabric = new CapabilityFabric(
        registry,
        new StaticConnectionLookup([candidateConnection]),
        new StaticPolicySource(policySnapshot)
      );

      const prepared = await fabric.prepareAction({
        intent: {
          capabilityId: body.capability_id,
          input: body.input ?? {},
          connectionId: body.connection_id || candidateConnection.id,
          preferredProvider: body.preferred_provider || authConn.provider,
        },
        actor: {
          actorId: actor.actorId,
          actorType: "human",
          tenantId: actor.tenantId,
          workspaceId: actor.workspaceId,
          roles: actor.roles,
          permissions: actor.permissions,
        },
        context: {
          workId: body.work_id,
          entityId: body.entity_id,
          correlationId: body.correlation_id || crypto.randomUUID(),
          origin: "workbench",
        },
        expectedEffects: body.expected_effects as readonly ExpectedEffectDraft[],
        idempotencyKey: body.idempotency_key,
      });

      if (isHealthy(prepared)) {
        const { plan, decision, resolved, binding, resolution } = prepared.data;
        await saveExecutionPlan(plan as any);
        await saveGovernanceDecision(decision as any, actor.tenantId);

        return NextResponse.json({
          ok: true,
          success: true,
          execution_plan: plan,
          governance_decision: decision,
          plan,
          decision,
          provenance: {
            capability: resolved.semanticCapability.id,
            tool_capability: resolved.toolCapability.id,
            source: resolution.source,
            provider: resolution.provider ?? resolved.toolCapability.provider,
            binding_kind: binding.kind,
            connection_id: binding.id,
          },
        });
      } else {
        console.warn("[capability prepare] Prepared action unhealthy:", JSON.stringify(prepared));
      }
    } catch (fallbackError) {
      console.error("[capability prepare] Canonical fabric fallback error:", fallbackError);
    }
  }

  return NextResponse.json(
    governData || { error: "Capability prepare failed" },
    { status: governStatus }
  );
}

export { CapabilityActor };
