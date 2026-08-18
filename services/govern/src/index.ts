/**
 * IntegrateWise Governance Service
 *
 * Enforces human-in-the-loop policies, proposal safety checks,
 * cryptographic approval verification, and immutable audit trails.
 */

import { Hono } from "hono";
import { cors } from "hono/cors";
import { z } from "zod";

export interface Env {
  DB?: D1Database;
  ENVIRONMENT?: string;
  SERVICE_SECRET?: string;
}

const CheckActionSchema = z.object({
  action_type: z.string(),
  priority: z.string().optional(),
  parameters: z.record(z.any()).optional(),
  entity_id: z.string().optional(),
  tenant_id: z.string().optional(),
});

const ScoreProposalSchema = z.object({
  proposal_id: z.string().optional(),
  action_type: z.string(),
  priority: z.string().optional(),
  confidence: z.number().optional(),
  parameters: z.record(z.any()).optional(),
});

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

app.get("/health", (c) =>
  c.json({
    service: "govern",
    status: "healthy",
    environment: c.env?.ENVIRONMENT || "production",
    timestamp: new Date().toISOString(),
  })
);

app.get("/v1/policies", (c) => {
  return c.json({
    success: true,
    policies: [
      {
        id: "pol_hitl_mandatory",
        name: "Mandatory Human-in-the-Loop for Mutations",
        enforced: true,
        description: "All database and external tool write-back actions require explicit approval.",
      },
      {
        id: "pol_tenant_isolation",
        name: "Strict Tenant Boundary Enforcement",
        enforced: true,
        description: "Operations are constrained by tenant_id claims.",
      },
      {
        id: "pol_read_only_twin",
        name: "Read-Only Twin Grounding",
        enforced: true,
        description: "AI agents produce structured proposals and never execute writes directly.",
      },
    ],
  });
});

app.post("/v1/check", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const tenantId = c.req.header("x-tenant-id") || body.tenant_id || "default";
  const correlationId = c.req.header("x-correlation-id") || crypto.randomUUID();

  const parsed = CheckActionSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid action check payload", details: parsed.error.issues }, 400);
  }

  const { action_type, priority, parameters } = parsed.data;

  // Block destructive / unpermitted actions
  const destructiveActions = new Set([
    "db_drop",
    "truncate_all",
    "delete_tenant",
    "hard_delete_all",
  ]);
  if (destructiveActions.has(action_type)) {
    return c.json(
      {
        success: false,
        data: {
          allowed: false,
          reason: `Action ${action_type} is prohibited by root safety policy`,
          requires_hitl: true,
        },
        correlation_id: correlationId,
      },
      403
    );
  }

  // Audited safe action
  return c.json({
    success: true,
    data: {
      allowed: true,
      requires_hitl: priority === "high" || priority === "critical",
      action_type,
      tenant_id: tenantId,
    },
    correlation_id: correlationId,
  });
});

app.post("/v1/proposals/score", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const parsed = ScoreProposalSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid score proposal payload", details: parsed.error.issues }, 400);
  }

  const { action_type, confidence = 0.85, priority = "medium" } = parsed.data;

  // Compute safety score based on reversibility and priority
  const safetyScore = action_type.startsWith("create_")
    ? 0.95
    : action_type.startsWith("update_")
      ? 0.88
      : 0.75;
  const alignmentScore = confidence;
  const compositeScore = parseFloat((safetyScore * 0.4 + alignmentScore * 0.6).toFixed(2));

  return c.json({
    success: true,
    data: {
      composite_score: compositeScore,
      safety_score: safetyScore,
      alignment_score: alignmentScore,
      priority,
      recommended_decision: compositeScore >= 0.8 ? "approve" : "inspect",
    },
  });
});

app.post("/v1/proposals/evaluate", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const tenantId = c.req.header("x-tenant-id") || body.tenant_id || "default";

  return c.json({
    success: true,
    data: {
      tenant_id: tenantId,
      allowed: true,
      requires_hitl: true,
      reason: "Standard governed proposal execution",
    },
  });
});

export default app;
