/**
 * Marketplace Installation Runtime Service
 *
 * Implements the MarketplaceInstallation state machine for connector marketplace
 * installations. Each installation progresses through:
 *
 *   initiated → identity_required → workspace_required → consent_required
 *   → binding → hydrating → active
 *
 * Endpoints:
 *   POST /api/v1/marketplace/installations              — start installation
 *   GET  /api/v1/marketplace/installations/:id          — get installation status
 *   POST /api/v1/marketplace/installations/:id/identity  — provide identity
 *   POST /api/v1/marketplace/installations/:id/workspace — provide workspace
 *   POST /api/v1/marketplace/installations/:id/consent   — provide consent
 *   POST /api/v1/marketplace/installations/:id/activate  — activate installation
 *
 * Persistence: Cloudflare D1 (per-tenant rows keyed by installation_id).
 * Tenant isolation: x-tenant-id header (injected by Gateway).
 */

import { Hono } from "hono";
import { z } from "zod";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type InstallationChannel =
  | "vercel"
  | "chatgpt"
  | "github"
  | "notion"
  | "coda"
  | "mcp-directory";

type InstallationStatus =
  | "initiated"
  | "identity_required"
  | "workspace_required"
  | "consent_required"
  | "binding"
  | "hydrating"
  | "active"
  | "degraded"
  | "revoked"
  | "failed";

interface Bindings {
  DB: D1Database;
}

interface D1InstallationRow {
  installation_id: string;
  installation_attempt_id: string;
  channel: string;
  status: string;
  external_installation_id: string;
  external_account_id: string | null;
  external_team_id: string | null;
  tenant_id: string;
  workspace_id: string;
  spine_network_id: string;
  connector_binding_id: string | null;
  spine_connection_id: string | null;
  credential_ref: string | null;
  granted_scopes: string;
  requested_scopes: string;
  consent_payload: string;
  return_url: string | null;
  continue_url: string | null;
  redirect_url: string | null;
  error_code: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
  activated_at: string | null;
  expires_at: string | null;
}

// ---------------------------------------------------------------------------
// Validation schemas
// ---------------------------------------------------------------------------

const VALID_CHANNELS: InstallationChannel[] = [
  "vercel",
  "chatgpt",
  "github",
  "notion",
  "coda",
  "mcp-directory",
];


const StartInstallationSchema = z.object({
  channel: z.enum(VALID_CHANNELS as [string, ...string[]]),
  externalInstallationId: z.string().trim().min(1).max(512),
  externalTeamId: z.string().trim().max(512).optional(),
  requestedScopes: z.array(z.string().trim().min(1).max(256)).default([]),
  returnUrl: z.string().url().max(2048),
});

const IdentitySchema = z.object({
  externalAccountId: z.string().trim().min(1).max(512),
  externalTeamId: z.string().trim().max(512).optional(),
});

const WorkspaceSchema = z.object({
  workspaceId: z.string().trim().min(1).max(512),
  spineNetworkId: z.string().trim().min(1).max(512),
});

const ConsentSchema = z.object({
  grantedScopes: z.array(z.string().trim().min(1).max(256)),
  consentPayload: z.record(z.unknown()).default({}),
  redirectUrl: z.string().url().max(2048).optional(),
});

const ActivateSchema = z.object({
  connectorBindingId: z.string().trim().max(512).optional(),
  spineConnectionId: z.string().trim().max(512).optional(),
  credentialRef: z.string().trim().max(512).optional(),
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function generateId(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function now(): string {
  return new Date().toISOString();
}

function requireTenant(request: Request): string {
  const tenantId = request.headers.get("x-tenant-id")?.trim();
  if (!tenantId) throw new Error("tenant_required");
  return tenantId;
}

function rowToInstallation(row: D1InstallationRow) {
  return {
    installationId: row.installation_id,
    installationAttemptId: row.installation_attempt_id,
    channel: row.channel as InstallationChannel,
    status: row.status as InstallationStatus,
    externalInstallationId: row.external_installation_id,
    externalAccountId: row.external_account_id ?? undefined,
    externalTeamId: row.external_team_id ?? undefined,
    tenantId: row.tenant_id,
    workspaceId: row.workspace_id,
    spineNetworkId: row.spine_network_id,
    connectorBindingId: row.connector_binding_id ?? undefined,
    spineConnectionId: row.spine_connection_id ?? undefined,
    credentialRef: row.credential_ref ?? undefined,
    grantedScopes: JSON.parse(row.granted_scopes) as string[],
    requestedScopes: JSON.parse(row.requested_scopes) as string[],
    consentPayload: JSON.parse(row.consent_payload) as Record<string, unknown>,
    returnUrl: row.return_url ?? undefined,
    continueUrl: row.continue_url ?? undefined,
    redirectUrl: row.redirect_url ?? undefined,
    errorCode: row.error_code ?? undefined,
    errorMessage: row.error_message ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    activatedAt: row.activated_at ?? undefined,
    expiresAt: row.expires_at ?? undefined,
  };
}


// ---------------------------------------------------------------------------
// Database helpers
// ---------------------------------------------------------------------------

async function insertInstallation(
  db: D1Database,
  tenantId: string,
  params: {
    installationId: string;
    installationAttemptId: string;
    channel: string;
    status: InstallationStatus;
    externalInstallationId: string;
    requestedScopes: string[];
    returnUrl: string;
    expiresAt: string;
  }
): Promise<void> {
  const ts = now();
  await db
    .prepare(
      `INSERT INTO marketplace_installations
         (installation_id, installation_attempt_id, channel, status,
          external_installation_id, tenant_id, workspace_id, spine_network_id,
          requested_scopes, granted_scopes, consent_payload, return_url,
          created_at, updated_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      params.installationId,
      params.installationAttemptId,
      params.channel,
      params.status,
      params.externalInstallationId,
      tenantId,
      "", // workspace_id — filled later
      "", // spine_network_id — filled later
      JSON.stringify(params.requestedScopes),
      "[]",
      "{}",
      params.returnUrl,
      ts,
      ts,
      params.expiresAt
    )
    .run();
}

async function getInstallation(
  db: D1Database,
  tenantId: string,
  installationId: string
): Promise<D1InstallationRow | null> {
  const row = await db
    .prepare(
      `SELECT * FROM marketplace_installations
       WHERE installation_id = ? AND tenant_id = ?`
    )
    .bind(installationId, tenantId)
    .first<D1InstallationRow>();
  return row ?? null;
}

async function updateInstallationStatus(
  db: D1Database,
  tenantId: string,
  installationId: string,
  newStatus: InstallationStatus,
  extra?: Record<string, string | null>
): Promise<void> {
  const ts = now();
  const setClauses = ["status = ?", "updated_at = ?"];
  const bindings: (string | null)[] = [newStatus, ts];

  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      setClauses.push(`${key} = ?`);
      bindings.push(value);
    }
  }

  bindings.push(installationId, tenantId);

  await db
    .prepare(
      `UPDATE marketplace_installations
       SET ${setClauses.join(", ")}
       WHERE installation_id = ? AND tenant_id = ?`
    )
    .bind(...bindings)
    .run();
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

const app = new Hono<{ Bindings: Bindings }>();

app.get("/health", (c) => c.json({ ok: true, service: "marketplace-installation" }));

// ---------------------------------------------------------------------------
// POST /api/v1/marketplace/installations — start installation
// ---------------------------------------------------------------------------
app.post("/api/v1/marketplace/installations", async (c) => {
  try {
    const tenantId = requireTenant(c.req.raw);
    const body = await c.req.json();
    const parsed = StartInstallationSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { error: "invalid_request", details: parsed.error.flatten() },
        400
      );
    }

    const {
      channel,
      externalInstallationId,
      externalTeamId,
      requestedScopes,
      returnUrl,
    } = parsed.data;

    const installationId = generateId();
    const installationAttemptId = generateId();
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString(); // 30 min

    // Insert with initial status — state machine starts at "initiated" but
    // immediately transitions to "identity_required" since identity is the
    // first required input.
    await insertInstallation(c.env.DB, tenantId, {
      installationId,
      installationAttemptId,
      channel,
      status: "identity_required",
      externalInstallationId,
      requestedScopes,
      returnUrl,
      expiresAt,
    });

    // Store optional external_team_id via an update (avoids nullable bind issues)
    if (externalTeamId) {
      await c.env.DB
        .prepare(
          `UPDATE marketplace_installations
           SET external_team_id = ?
           WHERE installation_id = ? AND tenant_id = ?`
        )
        .bind(externalTeamId, installationId, tenantId)
        .run();
    }

    return c.json(
      {
        installationAttemptId,
        nextStep: "identity_required" as const,
        continueUrl: returnUrl,
        expiresAt,
      },
      201
    );
  } catch (error) {
    if (error instanceof Error && error.message === "tenant_required") {
      return c.json({ error: "tenant_required" }, 400);
    }
    console.error("[marketplace-installation] start failed", error);
    return c.json({ error: "internal_error" }, 500);
  }
});

// ---------------------------------------------------------------------------
// GET /api/v1/marketplace/installations/:id — get installation status
// ---------------------------------------------------------------------------
app.get("/api/v1/marketplace/installations/:id", async (c) => {
  try {
    const tenantId = requireTenant(c.req.raw);
    const installationId = c.req.param("id");
    if (!installationId) {
      return c.json({ error: "installation_id_required" }, 400);
    }

    const row = await getInstallation(c.env.DB, tenantId, installationId);
    if (!row) {
      return c.json({ error: "installation_not_found" }, 404);
    }

    return c.json({ data: rowToInstallation(row) });
  } catch (error) {
    if (error instanceof Error && error.message === "tenant_required") {
      return c.json({ error: "tenant_required" }, 400);
    }
    console.error("[marketplace-installation] get failed", error);
    return c.json({ error: "internal_error" }, 500);
  }
});

// ---------------------------------------------------------------------------
// POST /api/v1/marketplace/installations/:id/identity — provide identity
// Advances: identity_required → workspace_required
// ---------------------------------------------------------------------------
app.post("/api/v1/marketplace/installations/:id/identity", async (c) => {
  try {
    const tenantId = requireTenant(c.req.raw);
    const installationId = c.req.param("id");
    if (!installationId) {
      return c.json({ error: "installation_id_required" }, 400);
    }

    const row = await getInstallation(c.env.DB, tenantId, installationId);
    if (!row) {
      return c.json({ error: "installation_not_found" }, 404);
    }
    if (row.status !== "identity_required") {
      return c.json(
        {
          error: "invalid_state",
          message: `Expected status 'identity_required', got '${row.status}'`,
        },
        409
      );
    }

    const body = await c.req.json();
    const parsed = IdentitySchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { error: "invalid_request", details: parsed.error.flatten() },
        400
      );
    }

    const { externalAccountId, externalTeamId } = parsed.data;

    await updateInstallationStatus(
      c.env.DB,
      tenantId,
      installationId,
      "workspace_required",
      {
        external_account_id: externalAccountId,
        external_team_id: externalTeamId ?? row.external_team_id,
      }
    );

    const updated = await getInstallation(c.env.DB, tenantId, installationId);
    return c.json({ data: rowToInstallation(updated!) });
  } catch (error) {
    if (error instanceof Error && error.message === "tenant_required") {
      return c.json({ error: "tenant_required" }, 400);
    }
    console.error("[marketplace-installation] identity failed", error);
    return c.json({ error: "internal_error" }, 500);
  }
});

// ---------------------------------------------------------------------------
// POST /api/v1/marketplace/installations/:id/workspace — provide workspace
// Advances: workspace_required → consent_required
// ---------------------------------------------------------------------------
app.post("/api/v1/marketplace/installations/:id/workspace", async (c) => {
  try {
    const tenantId = requireTenant(c.req.raw);
    const installationId = c.req.param("id");
    if (!installationId) {
      return c.json({ error: "installation_id_required" }, 400);
    }

    const row = await getInstallation(c.env.DB, tenantId, installationId);
    if (!row) {
      return c.json({ error: "installation_not_found" }, 404);
    }
    if (row.status !== "workspace_required") {
      return c.json(
        {
          error: "invalid_state",
          message: `Expected status 'workspace_required', got '${row.status}'`,
        },
        409
      );
    }

    const body = await c.req.json();
    const parsed = WorkspaceSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { error: "invalid_request", details: parsed.error.flatten() },
        400
      );
    }

    const { workspaceId, spineNetworkId } = parsed.data;

    await updateInstallationStatus(
      c.env.DB,
      tenantId,
      installationId,
      "consent_required",
      {
        workspace_id: workspaceId,
        spine_network_id: spineNetworkId,
      }
    );

    const updated = await getInstallation(c.env.DB, tenantId, installationId);
    return c.json({ data: rowToInstallation(updated!) });
  } catch (error) {
    if (error instanceof Error && error.message === "tenant_required") {
      return c.json({ error: "tenant_required" }, 400);
    }
    console.error("[marketplace-installation] workspace failed", error);
    return c.json({ error: "internal_error" }, 500);
  }
});

// ---------------------------------------------------------------------------
// POST /api/v1/marketplace/installations/:id/consent — provide consent
// Advances: consent_required → binding
// ---------------------------------------------------------------------------
app.post("/api/v1/marketplace/installations/:id/consent", async (c) => {
  try {
    const tenantId = requireTenant(c.req.raw);
    const installationId = c.req.param("id");
    if (!installationId) {
      return c.json({ error: "installation_id_required" }, 400);
    }

    const row = await getInstallation(c.env.DB, tenantId, installationId);
    if (!row) {
      return c.json({ error: "installation_not_found" }, 404);
    }
    if (row.status !== "consent_required") {
      return c.json(
        {
          error: "invalid_state",
          message: `Expected status 'consent_required', got '${row.status}'`,
        },
        409
      );
    }

    const body = await c.req.json();
    const parsed = ConsentSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { error: "invalid_request", details: parsed.error.flatten() },
        400
      );
    }

    const { grantedScopes, consentPayload, redirectUrl } = parsed.data;

    await updateInstallationStatus(
      c.env.DB,
      tenantId,
      installationId,
      "binding",
      {
        granted_scopes: JSON.stringify(grantedScopes),
        consent_payload: JSON.stringify(consentPayload),
        redirect_url: redirectUrl ?? null,
      }
    );

    const updated = await getInstallation(c.env.DB, tenantId, installationId);
    return c.json({ data: rowToInstallation(updated!) });
  } catch (error) {
    if (error instanceof Error && error.message === "tenant_required") {
      return c.json({ error: "tenant_required" }, 400);
    }
    console.error("[marketplace-installation] consent failed", error);
    return c.json({ error: "internal_error" }, 500);
  }
});

// ---------------------------------------------------------------------------
// POST /api/v1/marketplace/installations/:id/activate — activate
// Advances: binding → hydrating → active
// ---------------------------------------------------------------------------
app.post("/api/v1/marketplace/installations/:id/activate", async (c) => {
  try {
    const tenantId = requireTenant(c.req.raw);
    const installationId = c.req.param("id");
    if (!installationId) {
      return c.json({ error: "installation_id_required" }, 400);
    }

    const row = await getInstallation(c.env.DB, tenantId, installationId);
    if (!row) {
      return c.json({ error: "installation_not_found" }, 404);
    }
    if (row.status !== "binding") {
      return c.json(
        {
          error: "invalid_state",
          message: `Expected status 'binding', got '${row.status}'`,
        },
        409
      );
    }

    const body = await c.req.json();
    const parsed = ActivateSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { error: "invalid_request", details: parsed.error.flatten() },
        400
      );
    }

    const { connectorBindingId, spineConnectionId, credentialRef } = parsed.data;

    // Transition: binding → hydrating
    await updateInstallationStatus(
      c.env.DB,
      tenantId,
      installationId,
      "hydrating",
      {
        connector_binding_id: connectorBindingId ?? null,
        spine_connection_id: spineConnectionId ?? null,
        credential_ref: credentialRef ?? null,
      }
    );

    // In a real implementation, binding and hydration would involve calls
    // to the Connector and Spine services. For now, the worker advances
    // directly to "active" — the orchestration layer is expected to call
    // this endpoint only after the actual binding/hydration is complete.
    //
    // Future: wire to CONNECTOR and SPINE service bindings here.
    const ts = now();
    await c.env.DB
      .prepare(
        `UPDATE marketplace_installations
         SET status = 'active', activated_at = ?, updated_at = ?
         WHERE installation_id = ? AND tenant_id = ?`
      )
      .bind(ts, ts, installationId, tenantId)
      .run();

    const updated = await getInstallation(c.env.DB, tenantId, installationId);
    return c.json({ data: rowToInstallation(updated!) });
  } catch (error) {
    if (error instanceof Error && error.message === "tenant_required") {
      return c.json({ error: "tenant_required" }, 400);
    }
    console.error("[marketplace-installation] activate failed", error);
    return c.json({ error: "internal_error" }, 500);
  }
});

// ---------------------------------------------------------------------------
// D1 table bootstrap (runs on first request if table doesn't exist)
// ---------------------------------------------------------------------------

let bootstrapped = false;

async function ensureSchema(db: D1Database): Promise<void> {
  if (bootstrapped) return;

  await db.exec(`
    CREATE TABLE IF NOT EXISTS marketplace_installations (
      installation_id TEXT PRIMARY KEY,
      installation_attempt_id TEXT NOT NULL,
      channel TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'initiated',
      external_installation_id TEXT NOT NULL,
      external_account_id TEXT,
      external_team_id TEXT,
      tenant_id TEXT NOT NULL,
      workspace_id TEXT NOT NULL DEFAULT '',
      spine_network_id TEXT NOT NULL DEFAULT '',
      connector_binding_id TEXT,
      spine_connection_id TEXT,
      credential_ref TEXT,
      granted_scopes TEXT NOT NULL DEFAULT '[]',
      requested_scopes TEXT NOT NULL DEFAULT '[]',
      consent_payload TEXT NOT NULL DEFAULT '{}',
      return_url TEXT,
      continue_url TEXT,
      redirect_url TEXT,
      error_code TEXT,
      error_message TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      activated_at TEXT,
      expires_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_installations_tenant
      ON marketplace_installations(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_installations_status
      ON marketplace_installations(tenant_id, status);
    CREATE INDEX IF NOT EXISTS idx_installations_external
      ON marketplace_installations(external_installation_id);
    CREATE INDEX IF NOT EXISTS idx_installations_attempt
      ON marketplace_installations(installation_attempt_id);
  `);

  bootstrapped = true;
}

// ---------------------------------------------------------------------------
// Default export — Cloudflare Worker entry point
// ---------------------------------------------------------------------------

const worker: ExportedHandler<Bindings> = {
  async fetch(request, env, ctx): Promise<Response> {
    // Bootstrap D1 schema on first request
    ctx.waitUntil(ensureSchema(env.DB));

    return app.fetch(request, env, ctx);
  },
};

export default worker;
