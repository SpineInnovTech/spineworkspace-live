/**
 * Neon routes for organization operating profiles and goals (ADR-2026-10-24-01).
 */

import type { Hono } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { z } from "zod";
import type { NeonWorkbenchBindings } from "./relational-store-binding";
import { workbenchPostgresSql } from "./relational-store-binding";
import { bootstrapDefaultGoalMeasurement } from "./goals-profile-bootstrap.js";
import { ensureCanonicalMembership } from "./neon-workbench.js";

function requireTenant(request: Request): string {
  const tenantId = request.headers.get("x-tenant-id")?.trim();
  if (!tenantId) throw new Error("tenant_required");
  return tenantId;
}

function requireActor(request: Request): string {
  const actorId = (
    request.headers.get("x-principal-id") ||
    request.headers.get("x-user-id")
  )?.trim();
  if (!actorId) throw new Error("actor_required");
  return actorId;
}

function database(env: NeonWorkbenchBindings) {
  return workbenchPostgresSql(env);
}

function serviceError(error: unknown): { status: ContentfulStatusCode; body: Record<string, unknown> } {
  const message = error instanceof Error ? error.message : "internal_error";
  if (message === "tenant_required" || message === "actor_required") {
    return { status: 401, body: { error: message } };
  }
  if (message === "forbidden" || message === "not_org_owner") {
    return { status: 403, body: { error: message } };
  }
  return { status: 500, body: { error: "internal_error" } };
}

const profileBodySchema = z.object({
  primary_category: z.enum(["product", "services"]),
  active_categories: z.array(z.enum(["product", "services"])).optional(),
  industry: z.string().optional(),
  offering_label: z.string().optional(),
  commercial_model: z.string().optional(),
  delivery_model: z.string().optional(),
  change_reason: z.string().optional(),
});

const objectiveBodySchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  scope: z.enum(["organization", "account"]).optional(),
  scope_ref: z.string().optional(),
  time_horizon: z.string().optional(),
});

const goalBodySchema = z.object({
  objective_id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  account_id: z.string().optional(),
  period_start: z.string().optional(),
  period_end: z.string().optional(),
  success_criteria: z.string().optional(),
  lifecycle_state: z
    .enum(["draft", "active", "paused", "reviewed", "completed", "retired"])
    .optional(),
});

async function ensureDefaultObjective(
  sql: ReturnType<typeof workbenchPostgresSql>,
  tenantId: string,
  actorId: string,
  profileVersion: number
): Promise<string> {
  const existing = (await sql`
    SELECT objective_id FROM spine.organization_objectives
    WHERE tenant_id = ${tenantId}
    ORDER BY created_at ASC LIMIT 1
  `) as { objective_id?: string }[];
  if (existing[0]?.objective_id) return existing[0].objective_id;
  const objectiveId = `obj_${tenantId}_default`;
  await sql`
    INSERT INTO spine.organization_objectives (
      objective_id, tenant_id, profile_version, title, description, owner_id, scope, lifecycle_state
    ) VALUES (
      ${objectiveId}, ${tenantId}, ${profileVersion},
      ${"Organization outcomes"}, ${"Default strategic objective for measurable goals."},
      ${actorId}, ${"organization"}, ${"active"}
    )
    ON CONFLICT (objective_id) DO NOTHING
  `;
  return objectiveId;
}

async function assertCanConfigureOrg(
  sql: ReturnType<typeof workbenchPostgresSql>,
  tenantId: string,
  actorId: string,
  request?: Request
): Promise<void> {
  const email = request?.headers.get("x-user-email")?.trim();
  const roleHint = request?.headers.get("x-user-role")?.trim().toLowerCase();

  let rows = (await sql`
    SELECT tu.org_role_id, r.name AS role_name, r.category
    FROM platform.tenant_users tu
    LEFT JOIN platform.org_roles r ON r.id = tu.org_role_id
    WHERE tu.tenant_id = ${tenantId}
      AND tu.external_user_id = ${actorId}
      AND tu.lifecycle_state = 'active'
    LIMIT 1
  `) as { org_role_id?: string; role_name?: string; category?: string }[];

  // JIT provision if missing and email claim is present
  if (rows.length === 0 && email) {
    await ensureCanonicalMembership(sql, tenantId, actorId, email, roleHint);
    rows = (await sql`
      SELECT tu.org_role_id, r.name AS role_name, r.category
      FROM platform.tenant_users tu
      LEFT JOIN platform.org_roles r ON r.id = tu.org_role_id
      WHERE tu.tenant_id = ${tenantId}
        AND tu.external_user_id = ${actorId}
        AND tu.lifecycle_state = 'active'
      LIMIT 1
    `) as { org_role_id?: string; role_name?: string; category?: string }[];
  }

  const roleId = rows[0]?.org_role_id?.toLowerCase() ?? "";
  const roleName = rows[0]?.role_name?.toLowerCase() ?? "";

  const isOwnerOrAdmin =
    roleId === "role-founder" ||
    roleId === "role-platform-admin" ||
    roleId === "role-ceo" ||
    roleName.includes("founder") ||
    roleName.includes("owner") ||
    roleName.includes("admin") ||
    roleHint === "owner" ||
    roleHint === "admin" ||
    roleHint === "founder" ||
    roleHint === "role-founder";

  if (!isOwnerOrAdmin) {
    throw new Error("not_org_owner");
  }
}

export function mountGoalsNeonRoutes(app: Hono) {
  app.get("/api/v1/spine/organization/profile", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const rows = (await sql`
        SELECT *
        FROM spine.organization_operating_profiles
        WHERE tenant_id = ${tenantId}
          AND effective_to IS NULL
        ORDER BY version DESC
        LIMIT 1
      `) as Record<string, unknown>[];
      return c.json({ profile: rows[0] ?? null, tenant_id: tenantId });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  app.post("/api/v1/spine/organization/profile", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const actorId = requireActor(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      await assertCanConfigureOrg(sql, tenantId, actorId, c.req.raw);

      const parsed = profileBodySchema.parse(await c.req.json());
      const active =
        parsed.active_categories?.length ? parsed.active_categories : [parsed.primary_category];

      const latest = (await sql`
        SELECT COALESCE(MAX(version), 0) AS max_version
        FROM spine.organization_operating_profiles
        WHERE tenant_id = ${tenantId}
      `) as { max_version?: number }[];
      const nextVersion = Number(latest[0]?.max_version ?? 0) + 1;
      const profileId = `opp_${tenantId}_v${nextVersion}`;

      await sql`
        UPDATE spine.organization_operating_profiles
        SET effective_to = now(), updated_at = now()
        WHERE tenant_id = ${tenantId} AND effective_to IS NULL
      `;

      await sql`
        INSERT INTO spine.organization_operating_profiles (
          profile_id, tenant_id, version, primary_category, active_categories,
          industry, offering_label, commercial_model, delivery_model,
          owner_id, approved_by, approved_at, change_reason
        ) VALUES (
          ${profileId}, ${tenantId}, ${nextVersion}, ${parsed.primary_category},
          ${JSON.stringify(active)}::jsonb,
          ${parsed.industry ?? null}, ${parsed.offering_label ?? null},
          ${parsed.commercial_model ?? null}, ${parsed.delivery_model ?? null},
          ${actorId}, ${actorId}, now(), ${parsed.change_reason ?? null}
        )
      `;

      await ensureDefaultObjective(sql, tenantId, actorId, nextVersion);
      await bootstrapDefaultGoalMeasurement(
        async (strings, ...values) => Array.from(await sql(strings, ...(values as never[]))),
        tenantId,
        actorId,
        nextVersion,
        parsed.primary_category
      );

      return c.json({ profile_id: profileId, version: nextVersion });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return c.json({ error: "invalid_body", details: error.flatten() }, 400);
      }
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  app.get("/api/v1/spine/objectives", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const rows = (await sql`
        SELECT * FROM spine.organization_objectives
        WHERE tenant_id = ${tenantId}
        ORDER BY updated_at DESC LIMIT 100
      `) as Record<string, unknown>[];
      return c.json({ objectives: rows, tenant_id: tenantId });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  app.post("/api/v1/spine/objectives", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const actorId = requireActor(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      await assertCanConfigureOrg(sql, tenantId, actorId, c.req.raw);
      const parsed = objectiveBodySchema.parse(await c.req.json());
      const profile = (await sql`
        SELECT version FROM spine.organization_operating_profiles
        WHERE tenant_id = ${tenantId} AND effective_to IS NULL
        ORDER BY version DESC LIMIT 1
      `) as { version?: number }[];
      const profileVersion = Number(profile[0]?.version ?? 1);
      const objectiveId = `obj_${crypto.randomUUID()}`;
      await sql`
        INSERT INTO spine.organization_objectives (
          objective_id, tenant_id, profile_version, title, description, owner_id,
          scope, scope_ref, time_horizon, lifecycle_state
        ) VALUES (
          ${objectiveId}, ${tenantId}, ${profileVersion}, ${parsed.title},
          ${parsed.description ?? null}, ${actorId},
          ${parsed.scope ?? "organization"}, ${parsed.scope_ref ?? null},
          ${parsed.time_horizon ?? null}, ${"active"}
        )
      `;
      return c.json({ objective_id: objectiveId });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return c.json({ error: "invalid_body", details: error.flatten() }, 400);
      }
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  app.get("/api/v1/spine/goals", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const accountId = c.req.query("account_id");
      const sql = database(c.env as NeonWorkbenchBindings);
      const rows = accountId
        ? ((await sql`
            SELECT g.*, o.title AS objective_title
            FROM spine.organization_goals g
            JOIN spine.organization_objectives o ON o.objective_id = g.objective_id AND o.tenant_id = g.tenant_id
            WHERE g.tenant_id = ${tenantId} AND g.account_id = ${accountId}
            ORDER BY g.updated_at DESC
          `) as Record<string, unknown>[])
        : ((await sql`
            SELECT g.*, o.title AS objective_title
            FROM spine.organization_goals g
            JOIN spine.organization_objectives o ON o.objective_id = g.objective_id AND o.tenant_id = g.tenant_id
            WHERE g.tenant_id = ${tenantId}
            ORDER BY g.updated_at DESC
            LIMIT 100
          `) as Record<string, unknown>[]);
      return c.json({ goals: rows, tenant_id: tenantId });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  app.get("/api/v1/spine/goals/context", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const accountId = c.req.query("account_id");
      const sql = database(c.env as NeonWorkbenchBindings);

      const profileRows = (await sql`
        SELECT profile_id, version, primary_category, active_categories
        FROM spine.organization_operating_profiles
        WHERE tenant_id = ${tenantId} AND effective_to IS NULL
        ORDER BY version DESC LIMIT 1
      `) as Record<string, unknown>[];

      const evalSql = accountId
        ? sql`
            SELECT e.*, g.title AS goal_title, g.account_id
            FROM spine.goal_evaluations e
            JOIN spine.organization_goals g ON g.goal_id = e.goal_id AND g.tenant_id = e.tenant_id AND g.version = e.goal_version
            JOIN spine.goal_metric_targets t ON t.target_id = e.target_id AND t.tenant_id = e.tenant_id
              AND t.goal_id = e.goal_id AND t.goal_version = e.goal_version AND t.effective_version = e.target_version
            LEFT JOIN spine.metric_observations o ON o.observation_id = e.observation_id AND o.tenant_id = e.tenant_id
              AND o.goal_id = e.goal_id AND o.metric_id = t.metric_id AND o.definition_version = t.definition_version
            WHERE e.tenant_id = ${tenantId} AND g.account_id = ${accountId}
              AND (e.observation_id IS NULL OR o.observation_id IS NOT NULL)
            ORDER BY COALESCE(o.calculated_at, e.evaluated_at) DESC, e.evaluated_at DESC, e.evaluation_id DESC LIMIT 50
          `
        : sql`
            SELECT e.*, g.title AS goal_title, g.account_id
            FROM spine.goal_evaluations e
            JOIN spine.organization_goals g ON g.goal_id = e.goal_id AND g.tenant_id = e.tenant_id AND g.version = e.goal_version
            JOIN spine.goal_metric_targets t ON t.target_id = e.target_id AND t.tenant_id = e.tenant_id
              AND t.goal_id = e.goal_id AND t.goal_version = e.goal_version AND t.effective_version = e.target_version
            LEFT JOIN spine.metric_observations o ON o.observation_id = e.observation_id AND o.tenant_id = e.tenant_id
              AND o.goal_id = e.goal_id AND o.metric_id = t.metric_id AND o.definition_version = t.definition_version
            WHERE e.tenant_id = ${tenantId}
              AND (e.observation_id IS NULL OR o.observation_id IS NOT NULL)
            ORDER BY COALESCE(o.calculated_at, e.evaluated_at) DESC, e.evaluated_at DESC, e.evaluation_id DESC LIMIT 50
          `;

      const evaluations = (await evalSql) as Record<string, unknown>[];

      return c.json({
        tenant_id: tenantId,
        operating_profile_ref: profileRows[0] ?? null,
        evaluations,
        coverage_note:
          evaluations.length === 0
            ? "No goal evaluations yet — connect sources and activate metric bindings."
            : undefined,
      });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  app.post("/api/v1/spine/goals", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const actorId = requireActor(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      await assertCanConfigureOrg(sql, tenantId, actorId, c.req.raw);

      const parsed = goalBodySchema.parse(await c.req.json());
      const objective = (await sql`
        SELECT objective_id FROM spine.organization_objectives
        WHERE objective_id = ${parsed.objective_id} AND tenant_id = ${tenantId}
        LIMIT 1
      `) as { objective_id?: string }[];
      if (!objective[0]?.objective_id) {
        return c.json({ error: "objective_not_found" }, 404);
      }

      const profile = (await sql`
        SELECT version FROM spine.organization_operating_profiles
        WHERE tenant_id = ${tenantId} AND effective_to IS NULL
        ORDER BY version DESC LIMIT 1
      `) as { version?: number }[];
      const profileVersion = Number(profile[0]?.version ?? 1);
      const goalId = `goal_${crypto.randomUUID()}`;

      await sql`
        INSERT INTO spine.organization_goals (
          goal_id, tenant_id, objective_id, profile_version, title, description,
          owner_id, account_id, period_start, period_end, success_criteria, lifecycle_state
        ) VALUES (
          ${goalId}, ${tenantId}, ${parsed.objective_id}, ${profileVersion},
          ${parsed.title}, ${parsed.description ?? null}, ${actorId},
          ${parsed.account_id ?? null},
          ${parsed.period_start ? new Date(parsed.period_start) : null},
          ${parsed.period_end ? new Date(parsed.period_end) : null},
          ${parsed.success_criteria ?? null},
          ${parsed.lifecycle_state ?? "draft"}
        )
      `;

      return c.json({ goal_id: goalId });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return c.json({ error: "invalid_body", details: error.flatten() }, 400);
      }
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });
}
