import { z } from "zod";
import { WorkspaceTwinAnswerSchema, WorkspaceTwinPlanSchema, WorkspaceTwinSignalsSchema } from "@spineworkspace/contracts";
import { bearerFromRequestHeaders } from "@/lib/session";
import { selectedTenantHint } from "@/lib/auth/tenant-selection";
import { publicRequestOrigin } from "@/lib/public-request-origin";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";

const ref = z.string().trim().min(1).max(240);
const focus = z.object({ entityId: ref.optional(), workId: ref.optional(), domain: ref.optional() }).strict();
const inputSchema = z.object({
  action: z.enum(["ask", "analyze", "assign", "signals"]),
  prompt: z.string().trim().min(1).max(8000).optional(),
  query: z.string().trim().min(1).max(8000).optional(),
  entity_id: ref.optional(), account_id: ref.optional(),
  entity: z.union([ref, z.object({ id: ref }).strict()]).optional(),
  context: z.object({ focus }).strict().optional(),
  request_key: ref.optional(),
}).strict();
const actorSchema = z.object({ actor_id: ref, actor_type: z.literal("human"), tenant_id: ref, workspace_id: ref, roles: z.array(ref).min(1) });
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store", Vary: "Cookie, Authorization" } });
const errorStatus = (status: number) => [400, 401, 403, 404, 409].includes(status) ? status : 503;

/** Retained Web entry: current Gateway actor and owner contracts remain authoritative. */
export async function runWorkspaceTwinRequest(request: Request, value: unknown): Promise<Response> {
  const expectedOrigin = publicRequestOrigin(request.headers, request.url);
  const site = request.headers.get("sec-fetch-site");
  if (!expectedOrigin || request.headers.get("origin") !== expectedOrigin || (site && site !== "same-origin"))
    return reply({ error: "origin_rejected" }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
    return reply({ error: "json_required" }, 415);
  const parsed = inputSchema.safeParse(value);
  if (!parsed.success) return reply({ error: "invalid_twin_request" }, 400);
  const input = parsed.data, operation = input.action === "analyze" ? "ask" : input.action;
  if (operation === "signals" && Object.keys(input).length !== 1) return reply({ error: "invalid_twin_request" }, 400);
  if (operation !== "signals" && (!input.prompt && !input.query || input.prompt && input.query && input.prompt !== input.query))
    return reply({ error: "invalid_twin_request" }, 400);
  if (operation === "assign" ? !input.request_key : input.request_key !== undefined)
    return reply({ error: "invalid_twin_request" }, 400);
  const refs = [input.entity_id, input.account_id, typeof input.entity === "string" ? input.entity : input.entity?.id, input.context?.focus.entityId].filter((id): id is string => id !== undefined);
  if (new Set(refs).size > 1) return reply({ error: "conflicting_entity_references" }, 400);
  const authorization = bearerFromRequestHeaders(request.headers);
  if (!authorization) return reply({ error: "authentication_required" }, 401);
  const origin = configuredGatewayOrigin();
  if (!origin) return reply({ error: "workspace_twin_unavailable" }, 503);
  try {
    const fetcher = await resolveGatewayFetcher(undefined, { tenantSelection: false });
    const tenantHint = await selectedTenantHint(request.headers, authorization);
    const profile = await fetcher(`${origin}/api/v1/workbench/actor`, {
      headers: { authorization, ...(tenantHint ? { "x-tenant-id": tenantHint } : {}) },
      cache: "no-store", redirect: "manual", signal: AbortSignal.any([request.signal, AbortSignal.timeout(12_000)]),
    });
    if (!profile.ok) return reply({ error: "workspace_identity_unavailable" }, errorStatus(profile.status));
    const actor = actorSchema.safeParse(await profile.json());
    if (!actor.success || actor.data.roles.some(role => /^(guest|host)$/i.test(role))) return reply({ error: "workspace_identity_unavailable" }, 403);
    const current = actor.data, expectedWorkspace = request.headers.get("x-expected-workspace-id");
    if (expectedWorkspace && expectedWorkspace !== current.workspace_id) return reply({ error: "workspace_scope_changed" }, 409);
    const headers = { authorization, "content-type": "application/json", "x-tenant-id": current.tenant_id, "x-expected-workspace-id": current.workspace_id };
    const entityId = refs[0];
    const body = operation === "signals" ? {} : operation === "ask"
      ? { query: input.query ?? input.prompt, ...(entityId ? { entity_id: entityId } : {}) }
      : { objective: input.query ?? input.prompt, request_key: input.request_key, ...(input.context || entityId ? { context: { focus: { ...input.context?.focus, ...(entityId ? { entityId } : {}) } } } : {}) };
    const response = await fetcher(`${origin}/api/v1/cognitive/twin/${operation}`, {
      method: "POST", headers, body: JSON.stringify(body), cache: "no-store", redirect: "manual",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(90_000)]),
    });
    if (!response.ok) {
      const problem: unknown = await response.json().catch(() => null);
      const unsupported = problem && typeof problem === "object" && "error" in problem && problem.error === "twin_domain_evidence_not_supported";
      return reply({ error: unsupported ? "twin_domain_evidence_not_supported" : "workspace_twin_unavailable" }, errorStatus(response.status));
    }
    const schema = operation === "ask" ? WorkspaceTwinAnswerSchema : operation === "signals" ? WorkspaceTwinSignalsSchema : WorkspaceTwinPlanSchema;
    const data = schema.safeParse(await response.json());
    if (!data.success || data.data.scope.tenantId !== current.tenant_id || data.data.scope.workspaceId !== current.workspace_id || data.data.scope.principalId !== current.actor_id)
      return reply({ error: "workspace_twin_invalid_response" }, 503);
    if (operation !== "assign") return reply({ success: true, action: operation, ...data.data });
    const plan = WorkspaceTwinPlanSchema.safeParse(data.data);
    if (!plan.success) return reply({ error: "workspace_twin_invalid_response" }, 503);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify([current.tenant_id, current.workspace_id, current.actor_id, input.request_key])));
    const expectedId = `tpl_${Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("")}`;
    if (plan.data.planId !== expectedId) return reply({ error: "workspace_twin_invalid_response" }, 503);
    const readback = await fetcher(`${origin}/api/v1/cognitive/twin/plans/${plan.data.planId}`, {
      headers, cache: "no-store", redirect: "manual", signal: AbortSignal.any([request.signal, AbortSignal.timeout(15_000)]),
    });
    if (!readback.ok) return reply({ error: "twin_plan_readback_unconfirmed", planId: plan.data.planId, request_key: input.request_key }, errorStatus(readback.status));
    const saved = WorkspaceTwinPlanSchema.safeParse(await readback.json());
    if (!saved.success || JSON.stringify(saved.data) !== JSON.stringify(plan.data)) return reply({ error: "twin_plan_readback_unconfirmed", planId: plan.data.planId, request_key: input.request_key }, 503);
    return reply({ success: true, action: "assign", result: saved.data, request_key: input.request_key });
  } catch { return reply({ error: "workspace_twin_unavailable" }, 503); }
}
