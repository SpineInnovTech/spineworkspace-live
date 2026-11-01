import { configuredGatewayOrigin, resolveGatewayFetcher, usesPrivateGatewayTransport } from "@/lib/server/gateway-transport";
/**
 * Twin Work Runtime Persistence API Route
 *
 * Implements authoritative runtime persistence for Spine Twin agent work (P0-6).
 * Persists Twin goals, plan steps, and execution receipts to the authoritative
 * runtime (Spine Work / Pipeline / Action Ledger), ensuring durable continuity
 * beyond browser-local storage.
 */

import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { resolveCapabilityActor } from "@/lib/capability/actor";
import { fetchAuthoritativeWork } from "@/lib/capability/authority-store";
import { createCanonicalWorkRecord } from "@/lib/spine/create-canonical-work-record";
import type { TwinGoal, TwinPlanStep } from "@spineworkspace/contracts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface PersistTwinWorkPayload {
  workId?: string;
  goal: TwinGoal;
  steps: TwinPlanStep[];
  receiptId?: string | null;
  denialEvidenceId?: string | null;
  tenantId?: string;
  principalId?: string;
  domainId?: string;
}

export async function POST(request: NextRequest) {
  let body: PersistTwinWorkPayload;
  try {
    body = (await request.json()) as PersistTwinWorkPayload;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const { goal, steps, receiptId, denialEvidenceId, tenantId, principalId, domainId, workId } = body;
  if (!goal || !goal.title) {
    return NextResponse.json({ error: "goal_required" }, { status: 400 });
  }

  // 1. Multi-Tenant Scoping Enforcement (Rule R20)
  const callerHeaderTenant = request.headers.get("x-tenant-id");
  if (callerHeaderTenant && tenantId && callerHeaderTenant !== tenantId) {
    return NextResponse.json(
      {
        error: "cross_tenant_access_denied",
        message: `Cross-tenant access violation: caller tenant '${callerHeaderTenant}' cannot persist work in tenant '${tenantId}'. Rule R20: Tenant scoping is mandatory.`,
      },
      { status: 403 }
    );
  }

  // 2. Mandatory Actor Authentication (Rule SEC-01)
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json(
      {
        error: "unauthorized",
        message: "Authentication required to access Twin work runtime. Rule SEC-01: Verified One Access session required.",
      },
      { status: 401 }
    );
  }

  const targetTenant = tenantId || actor.tenantId;
  if (callerHeaderTenant && callerHeaderTenant !== targetTenant) {
    return NextResponse.json(
      {
        error: "cross_tenant_access_denied",
        message: `Cross-tenant access violation: caller tenant '${callerHeaderTenant}' cannot persist work in tenant '${targetTenant}'. Rule R20: Tenant scoping is mandatory.`,
      },
      { status: 403 }
    );
  }

  if (actor.tenantId !== targetTenant) {
    return NextResponse.json(
      {
        error: "cross_tenant_access_denied",
        message: `Cross-tenant access violation: session actor tenant '${actor.tenantId}' cannot persist work in tenant '${targetTenant}'. Rule R20: Tenant scoping is mandatory.`,
      },
      { status: 403 }
    );
  }

  // 3. Domain Authorization Enforcement (Rule SEC-01 / P0-2)
  const targetDomain =
    domainId ||
    (goal as unknown as { domainId?: string }).domainId ||
    ((goal as unknown as { metadata?: Record<string, unknown> }).metadata?.domainId as string | undefined);

  const hasUniversalDomainAccess =
    actor.roles.some((r) => ["owner", "admin", "role:founder", "role:bizops"].includes(r.toLowerCase())) ||
    actor.permissions.includes("domain:*") ||
    actor.permissions.includes("domain:all") ||
    actor.permissions.includes("*");

  if (!hasUniversalDomainAccess) {
    const permittedDomains = actor.permissions
      .filter((p) => p.startsWith("domain:") && p !== "domain:*" && p !== "domain:all")
      .map((p) => p.replace("domain:", "").toLowerCase().trim());

    let effectiveDomain = targetDomain ? targetDomain.toLowerCase().trim() : undefined;
    if (!effectiveDomain) {
      if (permittedDomains.length === 1) {
        effectiveDomain = permittedDomains[0];
      } else if (permittedDomains.length === 0) {
        return NextResponse.json(
          {
            error: "unauthorized_domain_access",
            message: `Domain access violation: principal '${actor.actorId}' has no domain permissions.`,
          },
          { status: 403 }
        );
      } else {
        return NextResponse.json(
          {
            error: "domain_required",
            message: `Domain specification required: principal '${actor.actorId}' has access to multiple domains [${permittedDomains.join(", ")}]. Please specify a target domainId.`,
          },
          { status: 400 }
        );
      }
    } else if (!permittedDomains.includes(effectiveDomain)) {
      return NextResponse.json(
        {
          error: "unauthorized_domain_access",
          message: `Domain access violation: principal '${actor.actorId}' is not authorized to persist work in domain '${effectiveDomain}'. Permitted: [${permittedDomains.join(", ")}].`,
        },
        { status: 403 }
      );
    }
  }

  const authorization = bearerFromRequestHeaders(request.headers);

  // 4. Authoritative Canonical Work persistence via Pipeline
  const workResult = await createCanonicalWorkRecord(authorization, {
    work_id: workId,
    title: goal.title,
    objective: goal.description || goal.title,
    priority: goal.priority || "medium",
    status: receiptId ? "done" : "in_progress",
    metadata: {
      work_id: workId,
      twin_goal_id: goal.id,
      coordinator_agent: "spine_twin",
      steps_count: steps?.length || 0,
      receipt_id: receiptId || null,
      denial_evidence_id: denialEvidenceId || null,
      steps_summary: steps?.map((s) => ({
        id: s.id,
        stepNumber: s.stepNumber,
        title: s.title,
        agent: s.assignedAgent,
        status: s.status,
        receiptId: s.receiptId,
      })),
      persisted_at: new Date().toISOString(),
    },
  });

  if (!workResult.ok) {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        error: workResult.error,
        message: `Canonical Pipeline work persistence rejected: ${workResult.error}`,
      },
      { status: typeof workResult.status === "number" ? workResult.status : 502 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      persisted: true,
      work_id: workResult.work_id,
      tenant_id: workResult.tenant_id || targetTenant,
      status: receiptId ? "completed" : "in_progress",
      persisted_at: new Date().toISOString(),
    },
    { status: 200, headers: { "Cache-Control": "private, no-store" } }
  );
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const tenantId = url.searchParams.get("tenantId");
  const principalId = url.searchParams.get("principalId");
  const workId = url.searchParams.get("workId");

  // 1. Multi-Tenant Header Scoping Enforcement (Rule R20)
  const callerHeaderTenant = request.headers.get("x-tenant-id");
  if (callerHeaderTenant && tenantId && callerHeaderTenant !== tenantId) {
    return NextResponse.json(
      {
        error: "cross_tenant_access_denied",
        message: `Cross-tenant access violation: caller tenant '${callerHeaderTenant}' cannot query work in tenant '${tenantId}'. Rule R20: Tenant scoping is mandatory.`,
      },
      { status: 403 }
    );
  }

  // 2. Mandatory Actor Authentication (Rule SEC-01)
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json(
      {
        error: "unauthorized",
        message: "Authentication required to query Twin work. Rule SEC-01: Verified One Access session required.",
      },
      { status: 401 }
    );
  }

  const targetTenant = tenantId || actor.tenantId;
  if (callerHeaderTenant && callerHeaderTenant !== targetTenant) {
    return NextResponse.json(
      {
        error: "cross_tenant_access_denied",
        message: `Cross-tenant access violation: caller tenant '${callerHeaderTenant}' cannot query work in tenant '${targetTenant}'. Rule R20: Tenant scoping is mandatory.`,
      },
      { status: 403 }
    );
  }

  if (actor.tenantId !== targetTenant) {
    return NextResponse.json(
      {
        error: "cross_tenant_access_denied",
        message: `Cross-tenant access violation: session actor tenant '${actor.tenantId}' cannot query work in tenant '${targetTenant}'. Rule R20: Tenant scoping is mandatory.`,
      },
      { status: 403 }
    );
  }

  // 3. Principal Ownership & Domain Enforcement
  const isOwnerOrAdmin =
    actor.roles.some((r) => ["owner", "admin", "role:founder", "role:bizops"].includes(r.toLowerCase())) ||
    actor.permissions.includes("domain:*") ||
    actor.permissions.includes("domain:all") ||
    actor.permissions.includes("*");

  const hasUniversalDomainAccess =
    isOwnerOrAdmin ||
    actor.permissions.includes("domain:*") ||
    actor.permissions.includes("domain:all") ||
    actor.permissions.includes("*");

  if (principalId && principalId !== actor.actorId && !isOwnerOrAdmin) {
    return NextResponse.json(
      {
        error: "forbidden_principal_access",
        message: `Principal access violation: actor '${actor.actorId}' cannot query work belonging to principal '${principalId}'.`,
      },
      { status: 403 }
    );
  }

  const domainId = url.searchParams.get("domainId");
  const normalizedDomainId = domainId ? domainId.toLowerCase().trim() : null;
  const permittedDomains = hasUniversalDomainAccess
    ? null
    : actor.permissions
        .filter((p) => p.startsWith("domain:") && p !== "domain:*" && p !== "domain:all")
        .map((p) => p.replace("domain:", "").toLowerCase().trim());

  if (!hasUniversalDomainAccess) {
    if (permittedDomains && permittedDomains.length === 0) {
      return NextResponse.json(
        {
          error: "unauthorized_domain_access",
          message: `Domain access violation: principal '${actor.actorId}' has no domain permissions.`,
        },
        { status: 403 }
      );
    }
    if (normalizedDomainId && permittedDomains && !permittedDomains.includes(normalizedDomainId)) {
      return NextResponse.json(
        {
          error: "unauthorized_domain_access",
          message: `Domain access violation: principal '${actor.actorId}' is not authorized to query work in domain '${normalizedDomainId}'. Permitted: [${permittedDomains.join(", ")}].`,
        },
        { status: 403 }
      );
    }
  }

  // 4. Genuine readback of active work from canonical storage with strict ownership filtering
  const authorization = bearerFromRequestHeaders(request.headers);
  const origin =
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "http://localhost:8786";

  let activeWork: Record<string, unknown> | null = null;
  try {
    const queryParams = new URLSearchParams({ limit: "10", tenant_id: targetTenant, mine: "true" });
    if (!isOwnerOrAdmin) {
      queryParams.set("principal_id", actor.actorId);
      if (actor.workspaceId) queryParams.set("workspace_id", actor.workspaceId);
      if (domainId) queryParams.set("department", domainId);
    } else {
      if (principalId) queryParams.set("principal_id", principalId);
      if (domainId) queryParams.set("department", domainId);
    }
    if (workId) queryParams.set("work_id", workId);

    const res = await (await resolveGatewayFetcher())(`${origin}/api/v1/spine/work?${queryParams.toString()}`, {
      method: "GET",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": targetTenant,
        "x-actor-id": actor.actorId,
        "x-user-id": actor.actorId,
        ...(authorization ? { Authorization: authorization } : {}),
      },
      signal: AbortSignal.timeout(15_000),
    });

    if (res.ok) {
      const data = (await res.json()) as { data?: Record<string, unknown>[]; tenant_id?: string };
      const rows = Array.isArray(data.data) ? data.data : [];

      // Filter rows strictly by tenant, workspace, ownership, and domain (Fail Closed on missing metadata)
      const eligibleRows = rows.filter((r) => {
        // Multi-tenant isolation (Rule R20: Tenant scoping is mandatory; missing tenant fails closed)
        const recordTenant = r.tenant_id || data.tenant_id;
        if (!recordTenant || recordTenant !== targetTenant) return false;

        // Ownership boundary: For non-owners, the work record must belong to the actor (Fail Closed if missing)
        if (!isOwnerOrAdmin) {
          const recordOwner =
            r.owner ||
            r.owner_id ||
            r.principal_id ||
            (r.metadata as Record<string, unknown> | undefined)?.owner ||
            (r.metadata as Record<string, unknown> | undefined)?.actor_id ||
            (r.metadata as Record<string, unknown> | undefined)?.principal_id;

          if (!recordOwner || recordOwner !== actor.actorId) {
            return false;
          }

          // Workspace boundary: Missing workspace fails closed when actor has workspace
          const recordWorkspace =
            r.workspace_id ||
            (r.metadata as Record<string, unknown> | undefined)?.workspace_id ||
            (r.metadata as Record<string, unknown> | undefined)?.workspace;

          if (actor.workspaceId && (!recordWorkspace || recordWorkspace !== actor.workspaceId)) {
            return false;
          }

          // Domain boundary: Missing domain fails closed when domain restrictions apply
          if (permittedDomains !== null) {
            const recordDomain =
              r.domain_id ||
              r.domain ||
              (r.metadata as Record<string, unknown> | undefined)?.domain_id ||
              (r.metadata as Record<string, unknown> | undefined)?.domain;

            if (!recordDomain || !permittedDomains.includes(String(recordDomain).toLowerCase().trim())) {
              return false;
            }
          }
        } else if (principalId) {
          const recordOwner =
            r.owner ||
            r.owner_id ||
            r.principal_id ||
            (r.metadata as Record<string, unknown> | undefined)?.owner ||
            (r.metadata as Record<string, unknown> | undefined)?.actor_id ||
            (r.metadata as Record<string, unknown> | undefined)?.principal_id;

          if (!recordOwner || recordOwner !== principalId) {
            return false;
          }
        }

        return true;
      });

      if (workId) {
        activeWork = eligibleRows.find((r) => r.work_id === workId || r.id === workId) ?? null;
      } else {
        activeWork = eligibleRows.find((r) => r.status !== "done") ?? eligibleRows[0] ?? null;
      }
    } else if (res.status !== 404) {
      return NextResponse.json(
        {
          error: "canonical_storage_read_failed",
          message: `Downstream canonical work service returned status ${res.status}.`,
        },
        { status: 502 }
      );
    }
  } catch (err: unknown) {
    if (configuredGatewayOrigin() || usesPrivateGatewayTransport()) {
      return NextResponse.json(
        {
          error: "canonical_storage_read_failed",
          message: `Downstream canonical work service unreachable: ${(err as Error)?.message || String(err)}`,
        },
        { status: 502 }
      );
    }
  }

  if (!activeWork) {
    activeWork = await fetchAuthoritativeWork(targetTenant, workId);
  }

  return NextResponse.json(
    {
      ok: true,
      tenantId: targetTenant,
      principalId: principalId || actor.actorId,
      active_work: activeWork,
      message: activeWork
        ? "Active Twin work loaded from canonical storage."
        : "No uncommitted Twin work found in active context runtime.",
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
