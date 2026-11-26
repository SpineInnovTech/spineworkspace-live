/** Workspace configuration owner fixture for local Console L-proofs (read paths only). */

export const MOCK_CONFIG_ACTIVE_ID = "cfg_a0000000-0000-4000-8000-000000000001";
export const MOCK_CONFIG_DRAFT_ID = "cfg_b0000000-0000-4000-8000-000000000002";

const HASH_ACTIVE = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const HASH_DRAFT = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const HASH_RUNTIME = "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc";
const AS_OF = "2026-11-25T12:00:00.000Z";

function scopeFromIdentity(identity, headers) {
  const tenantId = headers["x-tenant-id"] ?? identity?.tenant_id;
  const workspaceId = headers["x-expected-workspace-id"] ?? headers["x-workspace-id"] ?? identity?.workspace_id;
  const principalId = identity?.user?.id ?? "principal-demo";
  return { tenantId, workspaceId, principalId };
}

function guardScope(identity, headers) {
  if (!identity?.tenant_id || !identity.workspace_id) {
    return { ok: false, status: 401, body: { error: "A verified product session is required" } };
  }
  const scope = scopeFromIdentity(identity, headers);
  if (headers["x-tenant-id"] && headers["x-tenant-id"] !== identity.tenant_id) {
    return { ok: false, status: 403, body: { error: "Current workspace membership does not permit this operation" } };
  }
  if (headers["x-expected-workspace-id"] && headers["x-expected-workspace-id"] !== identity.workspace_id) {
    return { ok: false, status: 409, body: { error: "Workspace changed; refresh before continuing" } };
  }
  return { ok: true, scope };
}

function envelope(scope, data) {
  return {
    format: "configuration-lifecycle.v1",
    scope: {
      tenantId: scope.tenantId,
      workspaceId: scope.workspaceId,
      principalId: scope.principalId,
    },
    asOf: AS_OF,
    data,
  };
}

function versionsForScope(scope) {
  const active = {
    id: MOCK_CONFIG_ACTIVE_ID,
    tenantId: scope.tenantId,
    workspaceId: scope.workspaceId,
    version: 1,
    status: "observed",
    payload: { workspace: { name: "Customer Zero console (mock)" } },
    payloadHash: HASH_ACTIVE,
    validation: {
      valid: true,
      issues: [],
      validatedAt: "2026-11-20T10:00:00.000Z",
      validatedBy: scope.principalId,
    },
    observation: {
      state: "verified",
      detail: "Workspace name matches tenants metadata (mock readback).",
      observedAt: "2026-11-24T10:00:00.000Z",
      source: "tenants.workspace",
    },
    createdBy: scope.principalId,
    createdAt: "2026-11-18T10:00:00.000Z",
    validatedAt: "2026-11-19T10:00:00.000Z",
    activatedAt: "2026-11-20T10:00:00.000Z",
    supersededAt: null,
    rollbackOf: null,
  };
  const draft = {
    id: MOCK_CONFIG_DRAFT_ID,
    tenantId: scope.tenantId,
    workspaceId: scope.workspaceId,
    version: 2,
    status: "draft",
    payload: { workspace: { name: "Draft workspace label (mock)" } },
    payloadHash: HASH_DRAFT,
    validation: null,
    observation: null,
    createdBy: scope.principalId,
    createdAt: "2026-11-25T11:00:00.000Z",
    validatedAt: null,
    activatedAt: null,
    supersededAt: null,
    rollbackOf: null,
  };
  return { active, draft, versions: [draft, active] };
}

export function handleConfigurationLifecycleRoute(input) {
  const { pathname, method, headers, identity, search } = input;
  const prefix = "/api/v1/configuration-lifecycle";
  if (!pathname.startsWith(prefix)) return { handled: false };
  if (search) {
    return { handled: true, status: 404, body: { error: "Configuration route not found" } };
  }

  const guard = guardScope(identity, headers);
  if (!guard.ok) return { handled: true, status: guard.status, body: guard.body };
  const { scope } = guard;
  const suffix = pathname.slice(prefix.length);
  const { active, draft, versions } = versionsForScope(scope);

  if (suffix === "/versions" && method === "GET") {
    return {
      handled: true,
      status: 200,
      body: envelope(scope, {
        versions,
        activeVersionId: active.id,
        truncated: false,
      }),
    };
  }

  if (suffix === "/active" && method === "GET") {
    return { handled: true, status: 200, body: envelope(scope, { version: active }) };
  }

  const versionMatch = /^\/versions\/(cfg_[a-f0-9-]{36})$/.exec(suffix);
  if (versionMatch && method === "GET") {
    const id = versionMatch[1];
    const version = versions.find((item) => item.id === id);
    if (!version) {
      return { handled: true, status: 404, body: { error: "Configuration version or workspace not found" } };
    }
    return { handled: true, status: 200, body: envelope(scope, { version }) };
  }

  const impactMatch = /^\/versions\/(cfg_[a-f0-9-]{36})\/impact$/.exec(suffix);
  if (impactMatch && method === "GET") {
    const id = impactMatch[1];
    const version = versions.find((item) => item.id === id);
    if (!version) {
      return { handled: true, status: 404, body: { error: "Configuration version or workspace not found" } };
    }
    return {
      handled: true,
      status: 200,
      body: envelope(scope, {
        preview: {
          versionId: id,
          payloadHash: version.payloadHash,
          activeVersionId: active.id,
          runtimeRevision: HASH_RUNTIME,
          changes:
            version.id === draft.id
              ? [{ path: "workspace.name", before: active.payload.workspace.name, after: version.payload.workspace.name }]
              : [],
          affectedCapabilities: [],
          affectedConnections: [],
          requiresActivation: false,
          blockers: [],
        },
      }),
    };
  }

  if (suffix === "/audit" && method === "GET") {
    return {
      handled: true,
      status: 200,
      body: envelope(scope, { events: [], truncated: false }),
    };
  }

  return { handled: true, status: 404, body: { error: "Configuration route not found" } };
}