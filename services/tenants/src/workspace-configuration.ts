import { Hono } from "hono";
import {
  digestContextRequestBody,
  verifyContextGatewayAssertion,
} from "@spineworkspace/context-contracts";
import { GATEWAY_ASSERTION_HEADER, resolveAuthority } from "./authority";
import type { Env } from "./context";

// This contract applies workspace metadata only. Connection, policy and runtime
// activation remain owned by their existing services, not this document.
const RECEIPT_KEY = "platformConfiguration";
const HASH = /^[a-f0-9]{64}$/;
type WorkspaceRow = { name: string; settings: string | null };
type Receipt = {
  versionId: string;
  version: number;
  payloadHash: string;
  appliedBy: string;
  appliedAt: string;
};

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  return `{${Object.entries(value)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, entry]) => `${JSON.stringify(key)}:${canonical(entry)}`)
    .join(",")}}`;
}

async function hash(value: unknown): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical(value)));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function parseSettings(row: WorkspaceRow): Record<string, unknown> {
  const settings = row.settings === null ? {} : record(JSON.parse(row.settings));
  if (!settings) throw new Error("Invalid workspace settings");
  return settings;
}

function receiptFrom(settings: Record<string, unknown>): Receipt | null {
  const receipt = record(settings[RECEIPT_KEY]);
  if (!receipt) return null;
  if (
    typeof receipt.versionId !== "string" ||
    !receipt.versionId ||
    !Number.isSafeInteger(receipt.version) ||
    Number(receipt.version) < 1 ||
    typeof receipt.payloadHash !== "string" ||
    !HASH.test(receipt.payloadHash) ||
    typeof receipt.appliedBy !== "string" ||
    typeof receipt.appliedAt !== "string" ||
    !Number.isFinite(Date.parse(receipt.appliedAt))
  ) {
    throw new Error("Invalid configuration receipt");
  }
  return receipt as Receipt;
}

export function workspaceMetadataPayload(value: unknown): { workspace: { name: string } } | null {
  const payload = record(value);
  const workspace = record(payload?.workspace);
  if (
    !payload ||
    Object.keys(payload).length !== 1 ||
    !workspace ||
    Object.keys(workspace).length !== 1 ||
    typeof workspace.name !== "string" ||
    !workspace.name.trim() ||
    workspace.name.length > 200
  )
    return null;
  return { workspace: { name: workspace.name } };
}

async function snapshot(row: WorkspaceRow, tenantId: string, workspaceId: string) {
  const configuration = receiptFrom(parseSettings(row));
  const payload = { workspace: { name: row.name } };
  const payloadHash = await hash(payload);
  return {
    tenantId,
    workspaceId,
    source: "tenants.workspace" as const,
    revision: await hash({ tenantId, workspaceId, name: row.name, settings: row.settings }),
    configuration,
    payload,
    payloadHash,
    observedAt: new Date().toISOString(),
    state: configuration
      ? configuration.payloadHash === payloadHash
        ? "verified"
        : "drifted"
      : "unmanaged",
  };
}

export const workspaceConfiguration = new Hono<{ Bindings: Env }>();

async function boundedBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      size += next.value.byteLength;
      if (size > 16_384) {
        await reader.cancel();
        return null;
      }
      chunks.push(next.value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(bytes);
  } finally {
    reader.releaseLock();
  }
}

workspaceConfiguration.on(["GET", "POST"], "/:operation", async (c) => {
  const operation = c.req.param("operation");
  if (
    !(
      (c.req.method === "GET" && operation === "observed") ||
      (c.req.method === "POST" && operation === "apply")
    )
  )
    return c.json({ error: "Not found" }, 404);
  const tenantId = c.req.param("tenantId")!;
  const workspaceId = c.req.param("workspaceId")!;
  c.header("Cache-Control", "no-store");
  try {
    const rawBody = c.req.method === "POST" ? await boundedBody(c.req.raw) : "";
    if (rawBody === null) return c.json({ error: "Configuration request exceeds 16 KiB" }, 413);
    // resolveAuthority verifies identity and membership. Bind service assertions
    // to this exact request too; a read assertion cannot authorize a write.
    const assertion = c.req.header(GATEWAY_ASSERTION_HEADER);
    if (assertion) {
      const secret = c.env.CONTEXT_GATEWAY_ASSERTION_SECRET?.trim();
      const claim = secret ? await verifyContextGatewayAssertion(secret, assertion) : null;
      if (
        !claim ||
        claim.method !== c.req.method ||
        claim.path !== new URL(c.req.url).pathname ||
        claim.bodyDigest !== (await digestContextRequestBody(rawBody))
      ) {
        return c.json({ error: "Request assertion rejected" }, 401);
      }
    }
    const authority = await resolveAuthority(c.req.raw, c.env, { requestedTenantId: tenantId });
    if (!authority.ok)
      return c.json({ error: authority.message, code: authority.code }, authority.status);
    if (operation === "apply" && !["owner", "admin"].includes(authority.role.toLowerCase())) {
      return c.json({ error: "Workspace metadata changes require owner or admin membership" }, 403);
    }
    const row = await c.env.DB.prepare(
      "SELECT name, settings FROM workspaces WHERE tenant_id = ? AND id = ?"
    )
      .bind(tenantId, workspaceId)
      .first<WorkspaceRow>();
    if (!row) return c.json({ error: "Workspace not found" }, 404);
    const current = await snapshot(row, tenantId, workspaceId);
    if (operation === "observed") return c.json(current);

    let body: Record<string, unknown> | null;
    try {
      body = record(JSON.parse(rawBody));
    } catch {
      return c.json({ error: "Invalid JSON" }, 400);
    }
    const payload = workspaceMetadataPayload(body?.payload);
    if (
      !body ||
      !payload ||
      typeof body.versionId !== "string" ||
      !body.versionId.trim() ||
      body.versionId.length > 200 ||
      !Number.isSafeInteger(body.version) ||
      Number(body.version) < 1 ||
      typeof body.payloadHash !== "string" ||
      !HASH.test(body.payloadHash) ||
      typeof body.expectedRevision !== "string" ||
      !HASH.test(body.expectedRevision) ||
      Object.keys(body).some(
        (key) =>
          !["versionId", "version", "payloadHash", "payload", "expectedRevision"].includes(key)
      )
    ) {
      return c.json(
        {
          error:
            "Only workspace.name is supported; an exact version, hash and expectedRevision are required",
        },
        400
      );
    }
    if ((await hash(payload)) !== body.payloadHash)
      return c.json({ error: "Payload hash mismatch" }, 409);
    // A lost acknowledgement may safely retry the same apply, but never revive
    // an older version or hide a runtime row changed since that apply.
    if (
      current.configuration?.versionId === body.versionId &&
      current.configuration.version === body.version &&
      current.configuration.payloadHash === body.payloadHash &&
      current.payloadHash === body.payloadHash
    ) {
      return c.json({
        applied: true,
        tenantId,
        workspaceId,
        source: "tenants.workspace",
        configuration: current.configuration,
        payloadHash: current.payloadHash,
        detail: "Workspace metadata was already applied.",
      });
    }
    if (
      current.revision !== body.expectedRevision ||
      current.configuration?.versionId === body.versionId ||
      (current.configuration && Number(body.version) <= current.configuration.version)
    ) {
      return c.json(
        { error: "Workspace changed; refresh the impact preview before applying" },
        409
      );
    }
    const receipt: Receipt = {
      versionId: body.versionId,
      version: Number(body.version),
      payloadHash: body.payloadHash,
      appliedBy: authority.principalId,
      appliedAt: new Date().toISOString(),
    };
    const settings = JSON.stringify({ ...parseSettings(row), [RECEIPT_KEY]: receipt });
    const result = await c.env.DB.prepare(
      `UPDATE workspaces SET name = ?, settings = ?, updated_at = ?
       WHERE tenant_id = ? AND id = ? AND name = ? AND settings IS ?
       AND EXISTS (SELECT 1 FROM tenant_users WHERE tenant_id = ? AND COALESCE(principal_id, id) = ?
         AND lower(status) = 'active' AND lower(role) IN ('owner', 'admin'))`
    )
      .bind(
        payload.workspace.name,
        settings,
        receipt.appliedAt,
        tenantId,
        workspaceId,
        row.name,
        row.settings,
        tenantId,
        authority.principalId
      )
      .run();
    if (result.meta.changes !== 1)
      return c.json({ error: "Workspace or membership changed; apply was not performed" }, 409);
    // This is an acknowledgement, never independent observation or readiness.
    return c.json({
      applied: true,
      tenantId,
      workspaceId,
      source: "tenants.workspace",
      configuration: receipt,
      payloadHash: body.payloadHash,
      detail:
        "Workspace name applied. Independent readback is still required; runtime activation is unchanged.",
    });
  } catch {
    return c.json({ error: "Workspace configuration owner is unavailable" }, 503);
  }
});
