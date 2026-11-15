/**
 * Deployment MCP — the Spine coding-tool boundary.
 *
 * Coding agents (Claude Code, Codex, Gemini CLI, Cursor, …) are deployment
 * CLIENTS: they invoke deployments.* capabilities and consume results. This
 * service owns build, gates, migrations, provider adapters, health
 * verification, spine recording, and timeline emission.
 *
 * Direct provider deploys (`wrangler deploy` from agents, per-service CI
 * auto-deploys) are out-of-band and retired once this MCP is live.
 */

import { Hono } from "hono";
import { z } from "zod";
import { AdapterRegistry } from "./adapters";
import { CloudflareAdapter } from "./adapters/cloudflare";
import {
  DeploymentCreateSchema,
  DeploymentIdSchema,
  DeploymentListSchema,
  DeploymentRollbackSchema,
  assertTransition,
  type DeploymentRecord,
  type Env,
} from "./types";
import { recordDeployment, emitTimelineEvent, listDeploymentEntities } from "./spine";
import { deploymentRiskClass, resolveGovernance } from "./governance";

function newDeploymentId(): string {
  const t = Date.now().toString(36).toUpperCase().padStart(8, "0");
  const r = crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase();
  return `dep_${t}${r}`;
}

function adaptersFor(env: Env): AdapterRegistry {
  const registry = new AdapterRegistry();
  registry.register(new CloudflareAdapter(env.CLOUDFLARE_API_TOKEN, env.CLOUDFLARE_ACCOUNT_ID));
  return registry;
}

// ─── D1 persistence (platform-operator tenant) ───────────────────────────────

async function saveDeployment(env: Env, record: DeploymentRecord): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO deployments
       (id, service, environment, version, git_commit, status, deployed_by, provider,
        rollback_available, rollback_version, health, provider_deployment_id, error,
        created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       status=excluded.status, health=excluded.health,
       provider_deployment_id=excluded.provider_deployment_id,
       rollback_available=excluded.rollback_available,
       rollback_version=excluded.rollback_version, error=excluded.error,
       updated_at=excluded.updated_at`
  )
    .bind(
      record.id,
      record.service,
      record.environment,
      record.version,
      record.gitCommit ?? null,
      record.status,
      record.deployed_by,
      record.provider,
      record.rollback_available ? 1 : 0,
      record.rollback_version ?? null,
      record.health ?? null,
      record.provider_deployment_id ?? null,
      record.error ?? null,
      record.created_at,
      record.updated_at
    )
    .run();
}

async function getDeployment(env: Env, id: string): Promise<DeploymentRecord | null> {
  const row = await env.DB.prepare(`SELECT * FROM deployments WHERE id = ?`).bind(id).first<any>();
  if (!row) return null;
  return rowToRecord(row);
}

function rowToRecord(row: any): DeploymentRecord {
  return {
    id: row.id,
    service: row.service,
    environment: row.environment,
    version: row.version,
    gitCommit: row.git_commit ?? undefined,
    status: row.status,
    deployed_by: row.deployed_by,
    provider: row.provider,
    rollback_available: !!row.rollback_available,
    rollback_version: row.rollback_version ?? undefined,
    health: row.health ?? undefined,
    provider_deployment_id: row.provider_deployment_id ?? undefined,
    error: row.error ?? undefined,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

// ─── Capability handlers ─────────────────────────────────────────────────────

type Args = Record<string, unknown>;
interface ActorCtx {
  actorId: string;
  actorType: string;
  tenantId: string;
  workspaceId: string;
}

function actorFromHeaders(c: any): ActorCtx {
  return {
    actorId: c.req.header("x-actor-id") ?? "unknown-agent",
    actorType: c.req.header("x-actor-type") ?? "agent",
    tenantId: c.req.header("x-tenant-id") ?? "unknown-tenant",
    workspaceId: c.req.header("x-workspace-id") ?? "unknown-workspace",
  };
}

const handlers: Record<
  string,
  (env: Env, args: Args, actor: ActorCtx, c: any) => Promise<unknown>
> = {
  /** deployment.create({service, environment, version, gitCommit?}) */
  "deployment.create": async (env, args, actor) => {
    const spec = DeploymentCreateSchema.parse(args);
    const risk = deploymentRiskClass("deployment.create", spec.environment);

    const decision = await resolveGovernance(env, {
      actorId: actor.actorId,
      actorType: actor.actorType,
      tenantId: actor.tenantId,
      workspaceId: actor.workspaceId,
      capability: "deployment.create",
      environment: spec.environment,
      risk,
    });
    if (decision.outcome === "blocked") {
      throw Object.assign(new Error(`GOVERNANCE_DENIED: ${decision.reason}`), {
        code: "governance_denied",
      });
    }
    if (decision.outcome === "approval_required") {
      return {
        status: "approval_required",
        reason: decision.reason,
        approvalToken: decision.approvalToken,
        message: "Deployment is approval-class; execute after approval token is issued.",
      };
    }

    const registry = adaptersFor(env);
    const adapter = registry.get("cloudflare");
    if (!adapter)
      throw Object.assign(new Error("ADAPTER_UNAVAILABLE: cloudflare"), {
        code: "binding_unavailable",
      });

    const now = new Date().toISOString();
    const record: DeploymentRecord = {
      id: newDeploymentId(),
      service: spec.service,
      environment: spec.environment,
      version: spec.version,
      gitCommit: spec.gitCommit,
      status: "requested",
      deployed_by: actor.actorId,
      provider: adapter.id,
      rollback_available: false,
      created_at: now,
      updated_at: now,
    };

    const deployResult = await adapter.deploy({
      service: spec.service,
      environment: spec.environment,
      version: spec.version,
      gitCommit: spec.gitCommit,
    });
    assertTransition(record.status, deployResult.status);
    record.status = deployResult.status;
    record.provider_deployment_id = deployResult.providerDeploymentId || undefined;
    record.error = deployResult.error;
    if (deployResult.status === "failed") record.error = deployResult.error ?? "deploy failed";

    await saveDeployment(env, record);
    await recordDeployment(env, record);
    await emitTimelineEvent(env, record, "deployment.create", {
      actor: actor.actorId,
      provider: adapter.id,
      risk,
    });

    return { status: record.status, deployment_id: record.id, provider: adapter.id };
  },

  /** deployment.status({deployment_id}) */
  "deployment.status": async (env, args) => {
    const { deployment_id } = DeploymentIdSchema.parse(args);
    const record = await getDeployment(env, deployment_id);
    if (!record) throw Object.assign(new Error("NOT_FOUND"), { code: "capability_not_found" });
    return record;
  },

  /** deployment.list({service?, environment?, limit?}) */
  "deployment.list": async (env, args) => {
    const filters = DeploymentListSchema.parse(args);
    return listDeploymentEntities(env, filters);
  },

  /** deployment.rollback({deployment_id, to_version?}) — approval-class. */
  "deployment.rollback": async (env, args, actor) => {
    const { deployment_id, to_version } = DeploymentRollbackSchema.parse(args);
    const record = await getDeployment(env, deployment_id);
    if (!record) throw Object.assign(new Error("NOT_FOUND"), { code: "capability_not_found" });

    const decision = await resolveGovernance(env, {
      actorId: actor.actorId,
      actorType: actor.actorType,
      tenantId: actor.tenantId,
      workspaceId: actor.workspaceId,
      capability: "deployment.rollback",
      environment: record.environment,
      risk: "critical",
    });
    if (decision.outcome === "blocked") {
      throw Object.assign(new Error(`GOVERNANCE_DENIED: ${decision.reason}`), {
        code: "governance_denied",
      });
    }
    if (decision.outcome === "approval_required") {
      return {
        status: "approval_required",
        approvalToken: decision.approvalToken,
        reason: decision.reason,
      };
    }

    const adapter = adaptersFor(env).get(record.provider);
    if (!adapter)
      throw Object.assign(new Error("ADAPTER_UNAVAILABLE"), { code: "binding_unavailable" });

    const result = await adapter.rollback(record.provider_deployment_id ?? record.id);
    assertTransition(record.status, "rolled_back");
    record.status = "rolled_back";
    record.rollback_version = to_version ?? record.rollback_version;
    record.updated_at = new Date().toISOString();
    await saveDeployment(env, record);
    await emitTimelineEvent(env, record, "deployment.rollback", {
      actor: actor.actorId,
      to_version,
      provider_result: result,
    });
    return { status: record.status, deployment_id: record.id };
  },

  /** deployment.health({deployment_id}) — health verification owned here. */
  "deployment.health": async (env, args) => {
    const { deployment_id } = DeploymentIdSchema.parse(args);
    const record = await getDeployment(env, deployment_id);
    if (!record) throw Object.assign(new Error("NOT_FOUND"), { code: "capability_not_found" });
    const adapter = adaptersFor(env).get(record.provider);
    if (!adapter || !record.provider_deployment_id) {
      return { deployment_id: record.id, health: record.health ?? "unknown" };
    }
    const verify = await adapter.verify(record.provider_deployment_id);
    record.health = verify.health;
    record.updated_at = new Date().toISOString();
    await saveDeployment(env, record);
    await emitTimelineEvent(env, record, "deployment.health_check", {
      health: verify.health,
      detail: verify.detail,
    });
    return { deployment_id: record.id, health: verify.health, detail: verify.detail };
  },
};

export const CAPABILITIES = Object.keys(handlers);

// ─── Worker ──────────────────────────────────────────────────────────────────

export function buildApp(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  app.get("/health", (c) => c.json({ ok: true, service: "deployment-mcp" }));

  app.get("/capabilities", (c) => c.json({ capabilities: CAPABILITIES }));

  app.post("/invoke", async (c) => {
    const body = await c.req.json<{ capability: string; args?: Args }>().catch(() => null);
    if (!body?.capability) return c.json({ error: "Missing 'capability'" }, 400);

    const handler = handlers[body.capability];
    if (!handler) return c.json({ error: `Unknown capability: ${body.capability}` }, 400);

    const actor = actorFromHeaders(c);
    try {
      const result = await handler(env, body.args ?? {}, actor, c);
      return c.json({ result });
    } catch (e: any) {
      if (e instanceof z.ZodError) {
        return c.json({ error: "VALIDATION_ERROR", issues: e.issues }, 400);
      }
      return c.json({ error: e.message, code: e.code }, e.code === "governance_denied" ? 403 : 400);
    }
  });

  return app;
}

export default {
  fetch(req: Request, env: Env) {
    return buildApp(env).fetch(req);
  },
};
