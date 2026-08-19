/**
 * Governed provider capability surface.
 *
 * Hermes calls exactly two routes here, and neither accepts a provider name, a
 * URL or an operation from the caller. The tool capability id is looked up in
 * the canonical registry, the connection is verified against the tenant, and
 * the operation comes from the registry entry — so a caller cannot widen what
 * it is allowed to do by renaming its request.
 *
 * Credentials never leave this service.
 */

import { Hono } from "hono";
import { z } from "zod";

import {
  createCanonicalRegistry,
  type ObservedEffect,
  type ToolCapability,
} from "@integratewise/capability";

interface CapabilityEnv {
  EDGE_DB?: D1Database;
  LOADER?: Fetcher;
  SERVICE_SECRET?: string;
  ENVIRONMENT?: string;
}

const registry = createCanonicalRegistry();

const app = new Hono<{ Bindings: CapabilityEnv }>();

const DispatchSchema = z
  .object({
    tool_capability_id: z.string().min(1).max(200),
    connection_id: z.string().min(1).max(240),
    idempotency_key: z.string().min(1).max(240),
    input: z.record(z.unknown()),
    execution_plan_id: z.string().min(1).max(240),
  })
  .strict();

const ObserveSchema = z
  .object({
    tool_capability_id: z.string().min(1).max(200),
    connection_id: z.string().min(1).max(240),
    provider_reference: z.string().max(240).optional(),
    idempotency_key: z.string().min(1).max(240),
    expected_effects: z.array(z.record(z.unknown())).max(25).default([]),
  })
  .strict();

interface ConnectionRow {
  id: string;
  tenant_id: string;
  workspace_id: string;
  connection_type: string;
  provider: string;
  status: string;
  granted_scopes: string;
}

function unauthorized(env: CapabilityEnv, headers: Headers): boolean {
  if (!env.SERVICE_SECRET) return true;
  return headers.get("x-service-secret") !== env.SERVICE_SECRET;
}

async function loadConnection(
  env: CapabilityEnv,
  tenantId: string,
  connectionId: string
): Promise<ConnectionRow | null> {
  if (!env.EDGE_DB) return null;
  const row = await env.EDGE_DB.prepare(
    `SELECT id, tenant_id, workspace_id, connection_type, provider, status, granted_scopes
       FROM tenant_connections
      WHERE id = ? AND tenant_id = ?`
  )
    .bind(connectionId, tenantId)
    .first<ConnectionRow>();
  return row ?? null;
}

/**
 * Re-check the binding on this side of the boundary. Hermes already verified
 * it, but the connector must not take that on trust.
 */
function bindingProblem(
  tool: ToolCapability | undefined,
  connection: ConnectionRow | null
): { code: string; message: string } | null {
  if (!tool) {
    return { code: "unknown_tool_capability", message: "Tool capability is not registered" };
  }
  if (!tool.enabled) {
    return { code: "tool_capability_disabled", message: "Tool capability is disabled" };
  }
  if (!connection) {
    return { code: "connection_not_found", message: "Connection not found for this tenant" };
  }
  if (connection.status !== "healthy") {
    return {
      code: `connection_${connection.status}`,
      message: `Connection is ${connection.status}`,
    };
  }
  if (connection.provider !== tool.provider || connection.connection_type !== tool.connectionType) {
    return {
      code: "connection_provider_mismatch",
      message: "Connection does not back this tool capability",
    };
  }
  let granted: string[] = [];
  try {
    const parsed: unknown = JSON.parse(connection.granted_scopes || "[]");
    if (Array.isArray(parsed)) granted = parsed.filter((s): s is string => typeof s === "string");
  } catch {
    granted = [];
  }
  if (!tool.scopes.every((scope) => granted.includes(scope))) {
    return {
      code: "insufficient_connection_scopes",
      message: "Connection does not grant the scopes this tool capability requires",
    };
  }
  return null;
}

app.post("/internal/capability/dispatch", async (c) => {
  if (unauthorized(c.env, c.req.raw.headers)) return c.json({ error: "forbidden" }, 403);

  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) return c.json({ error: "x-tenant-id required" }, 400);

  const parsed = DispatchSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) {
    return c.json(
      { error: { code: "invalid_dispatch", message: "Invalid dispatch payload" } },
      400
    );
  }

  const tool = registry.getTool(parsed.data.tool_capability_id);
  const connection = await loadConnection(c.env, tenantId, parsed.data.connection_id);
  const problem = bindingProblem(tool, connection);
  if (problem || !tool || !connection) {
    return c.json(
      { error: problem ?? { code: "binding_unavailable", message: "Binding unavailable" } },
      409
    );
  }

  if (!c.env.LOADER) {
    return c.json(
      {
        error: {
          code: "provider_transport_unavailable",
          message: "No provider transport is bound; nothing was dispatched",
          retryable: true,
        },
      },
      503
    );
  }

  // The operation is taken from the registry entry, never from the caller.
  const res = await c.env.LOADER.fetch(
    new Request(
      `https://loader/internal/connections/${encodeURIComponent(connection.id)}/operations/${encodeURIComponent(tool.operation)}`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-tenant-id": tenantId,
          "x-workspace-id": connection.workspace_id,
          "x-idempotency-key": parsed.data.idempotency_key,
          "x-correlation-id": c.req.header("x-correlation-id") ?? crypto.randomUUID(),
        },
        body: JSON.stringify({
          provider: tool.provider,
          operation: tool.operation,
          input: parsed.data.input,
          idempotency_key: parsed.data.idempotency_key,
          execution_plan_id: parsed.data.execution_plan_id,
        }),
      }
    )
  ).catch(() => null);

  if (!res) {
    return c.json(
      {
        error: {
          code: "provider_transport_failed",
          message: "Provider transport did not respond",
          retryable: true,
        },
      },
      502
    );
  }

  const body = (await res.json().catch(() => ({}))) as {
    provider_reference?: string;
    id?: string;
    error?: { code?: string; message?: string };
  };

  if (!res.ok) {
    return c.json(
      {
        error: {
          code: body.error?.code ?? "provider_rejected",
          message: body.error?.message ?? `Provider transport returned ${res.status}`,
          retryable: res.status >= 500,
        },
      },
      res.status >= 500 ? 502 : 409
    );
  }

  return c.json({
    acknowledged: true,
    provider_reference: body.provider_reference ?? body.id,
    raw: body as Record<string, unknown>,
  });
});

app.post("/internal/capability/observe", async (c) => {
  if (unauthorized(c.env, c.req.raw.headers)) return c.json({ error: "forbidden" }, 403);

  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) return c.json({ error: "x-tenant-id required" }, 400);

  const parsed = ObserveSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) {
    return c.json({ error: { code: "invalid_observe", message: "Invalid observe payload" } }, 400);
  }

  const tool = registry.getTool(parsed.data.tool_capability_id);
  const connection = await loadConnection(c.env, tenantId, parsed.data.connection_id);
  if (!tool || !connection || !c.env.LOADER || !parsed.data.provider_reference) {
    // Nothing observed. Reconciliation then refuses to report completion —
    // an unobservable execution is never treated as a successful one.
    return c.json({ observed_effects: [] });
  }

  const res = await c.env.LOADER.fetch(
    new Request(
      `https://loader/internal/connections/${encodeURIComponent(connection.id)}/records/${encodeURIComponent(parsed.data.provider_reference)}`,
      {
        method: "GET",
        headers: {
          "x-tenant-id": tenantId,
          "x-workspace-id": connection.workspace_id,
          "x-correlation-id": c.req.header("x-correlation-id") ?? crypto.randomUUID(),
        },
      }
    )
  ).catch(() => null);

  if (!res || !res.ok) return c.json({ observed_effects: [] });

  const record = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!record) return c.json({ observed_effects: [] });

  // The signature comes from the registry, exactly as the plan's expected
  // effects did, so reconciliation compares like with like.
  const observed: ObservedEffect = {
    kind: tool.effectSignature.kind,
    operation: tool.effectSignature.operation,
    targetType: tool.effectSignature.targetType,
    targetId: parsed.data.provider_reference,
    observedAt: new Date().toISOString(),
    source: "provider_read_back",
    attributes: record,
  };

  return c.json({ observed_effects: [observed] });
});

export default app;
