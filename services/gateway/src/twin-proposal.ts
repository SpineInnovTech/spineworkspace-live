/**
 * Twin Proposal — the thin contextual-proposer seam.
 *
 * Twin observes the Work + connected estate + available capabilities and
 * returns a bounded, executable proposal. It does NOT execute: the human
 * (or auto_read policy) confirms through the existing governed seam
 * POST /api/v1/handoff/prepare — this endpoint only constructs exactly the
 * body that seam accepts.
 *
 * Proposals are Spine-derived: the Work entity carries the intent
 * (objective, finding, providers, optional explicit proposed_action), the
 * activated manifest carries which capabilities are truly executable, and
 * the last execution carries continuity. Nothing is invented client-side.
 */

import {
  getActivatedWorkbenchRuntimeEvidence,
  workbenchCapabilitySurface,
} from "./workbench-capabilities";
import { resolveGatewayCapability } from "./canonical-resolution";
import { safeParseJson } from "@spineworkspace/types";

export interface TwinProposalActor {
  tenantId: string;
  userId: string;
  role: string;
}

export interface TwinProposalEnv {
  DB?: D1Database;
}

const READ_CAPABILITY = /(?:^|[._])(read|get|list|inspect|discover|query|search|describe)(?:[._]|$)/i;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

interface ProposalAction {
  kind: string;
  target: string;
  params: Record<string, unknown>;
  capabilities: string[];
}

/**
 * Derive the next bounded action from the Work entity itself. An explicit
 * `data.proposed_action` authored in Spine always wins; otherwise infer
 * from providers/finding. Returns null when nothing executable can be
 * proposed — Twin must say so rather than fabricate.
 */
function deriveAction(
  work: { name?: string; status?: string; data: Record<string, unknown> }
): ProposalAction | null {
  const explicit = work.data.proposed_action as
    | { kind?: string; target?: string; params?: Record<string, unknown>; capabilities?: string[] }
    | undefined;
  if (explicit?.kind && explicit?.target) {
    return {
      kind: String(explicit.kind),
      target: String(explicit.target),
      params: (explicit.params as Record<string, unknown>) || {},
      capabilities: (explicit.capabilities || []).map(String),
    };
  }

  const providers = ((work.data.providers as string[]) || []).map(String);
  const objective = String(work.data.objective || "");
  const hasDeploymentContext =
    (providers.includes("cloudflare-api") || providers.includes("github")) &&
    /main|deployment|production/i.test(objective + (work.name || ""));
  if (hasDeploymentContext) {
    return {
      kind: "deployment.drift.verify",
      target: `${work.name || "production"} — production deployment vs canonical main`,
      params: { branch: "main" },
      capabilities: ["repo.read", "infrastructure.inspect"],
    };
  }
  return null;
}

export async function handleTwinPropose(
  env: TwinProposalEnv,
  actor: TwinProposalActor,
  request: Request
): Promise<Response> {
  const db = env.DB;
  if (!db) return json({ error: "twin_unavailable" }, 503);

  const body = (await request.json().catch(() => ({}))) as { work_id?: string };
  const workRef = String(body.work_id || "").trim();
  if (!workRef) return json({ error: "work_id required" }, 400);

  const work = await db
    .prepare(
      `SELECT id, name, status, data FROM spine_entities
        WHERE tenant_id = ? AND entity_type = 'work' AND (id = ? OR source_id = ?)`
    )
    .bind(actor.tenantId, workRef, workRef)
    .first<{ id?: string; name?: string; status?: string; data?: string }>();
  if (!work) return json({ error: "work_not_found", detail: workRef }, 404);

  const workData = safeParseJson(work.data) as Record<string, unknown>;
  const action = deriveAction({ name: work.name, status: work.status, data: workData });
  if (!action) {
    return json({
      proposal: null,
      reason: "no_executable_proposal",
      work: { id: work.id, title: work.name, status: work.status },
    });
  }

  // Bind the proposal to reality: every requested capability must resolve
  // through the ONE canonical capability fabric, and execution must be
  // read-class for auto-approval — otherwise the proposal is flagged for
  // human approval. The activated manifest is boundary evidence, not the
  // resolver.
  const runtime = await getActivatedWorkbenchRuntimeEvidence(db, actor.tenantId);
  const surface = await workbenchCapabilitySurface(db, actor.tenantId);
  const resolvedRoutes: { capabilityId: string; provider: string; adapter: string }[] = [];
  const unavailable: string[] = [];
  for (const capabilityId of action.capabilities) {
    const resolution = await resolveGatewayCapability({
      db,
      actor: {
        actorId: actor.userId,
        actorType: "twin",
        tenantId: actor.tenantId,
        roles: [actor.role],
      },
      capabilityId,
      surface,
      manifestBindings: runtime.manifest.bindings.map((b) => ({
        providerConfigKey: b.providerConfigKey,
        capabilityId: b.capabilityId,
        adapter: b.adapter,
      })),
    });
    if (resolution.resolved) {
      resolvedRoutes.push({
        capabilityId,
        provider: resolution.provider || "",
        adapter: resolution.terminalState === "resolved_host" ? "managed" : resolution.source,
      });
    } else {
      unavailable.push(capabilityId);
    }
  }

  const autoApprovable =
    unavailable.length === 0 &&
    action.capabilities.every((c) => READ_CAPABILITY.test(c)) &&
    resolvedRoutes.every((r) => r.adapter === "managed");

  const lastExecution = workData.last_execution as
    | { handoff_id?: string; status?: string; host?: string; observed_at?: string }
    | undefined;
  const rationale = [
    workData.finding ? `Current finding: ${String(workData.finding)}` : null,
    lastExecution
      ? `Last verified ${lastExecution.observed_at || "previously"} (${lastExecution.status}) via ${lastExecution.host || "host"} — re-check state.`
      : "No prior execution recorded — first verification.",
    unavailable.length
      ? `Unavailable capabilities excluded: ${unavailable.join(", ")}`
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  const proposal = {
    proposal_id: crypto.randomUUID(),
    work: { id: work.id, title: work.name, status: work.status },
    intent:
      action.kind === "deployment.drift.verify"
        ? "Verify production deployment against canonical main"
        : `${action.kind} on ${action.target}`,
    action,
    capabilities: action.capabilities.filter((c) => !unavailable.includes(c)),
    resolved_routes: resolvedRoutes,
    governance: {
      approval: autoApprovable ? "auto_read" : "requires_approval",
      note: autoApprovable
        ? "Read-class capabilities execute automatically under existing policy."
        : "Contains write-class or unrouted capability — human approval required.",
    },
    rationale,
    /** Exact body for POST /api/v1/handoff/prepare on confirm. */
    prepare_body: {
      capabilities: action.capabilities.filter((c) => !unavailable.includes(c)),
      action: { kind: action.kind, target: action.target, params: action.params },
      work: { id: work.id },
    },
  };

  return json({ proposal });
}

export async function routeTwinProposalRequest(
  request: Request,
  env: TwinProposalEnv,
  actor: TwinProposalActor
): Promise<Response | null> {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  if (url.pathname === "/api/v1/twin/propose" && request.method === "POST") {
    return handleTwinPropose(env, actor, request);
  }
  return null;
}
