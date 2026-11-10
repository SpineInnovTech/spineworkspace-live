// Synthetic owner transport only. SQLite owner tests establish durable semantics.
import { createHash } from "node:crypto";
const states = new Map();
const prefix = "/api/v1/configuration-lifecycle";
const hash = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const stamp = () => new Date().toISOString();
function send(res, status, value) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(value));
  return true;
}
async function readBody(req) {
  let value = "";
  for await (const chunk of req) {
    value += chunk;
    if (value.length > 16_000) throw new Error("fixture_body_too_large");
  }
  return JSON.parse(value || "{}");
}
function addVersion(state, scope, payload, rollbackOf = null) {
  const version = {
    id: `config-fixture-${state.versions.length + 1}`, tenantId: scope.tenantId,
    workspaceId: scope.workspaceId, version: state.versions.length + 1, status: "draft",
    payload, payloadHash: hash(payload), validation: null, observation: null,
    createdBy: scope.principalId, createdAt: stamp(), validatedAt: null,
    activatedAt: null, supersededAt: null, rollbackOf,
  };
  state.versions.unshift(version);
  return version;
}
function audit(state, scope, version, action) {
  state.events.unshift({
    id: `config-audit-fixture-${state.events.length + 1}`, tenantId: scope.tenantId,
    workspaceId: scope.workspaceId, actorId: scope.principalId, actorRole: "admin", action,
    targetType: "config_version", targetId: version.id, outcome: "succeeded",
    detail: { version: version.version, status: version.status, payloadHash: version.payloadHash,
      rollbackOf: version.rollbackOf }, traceId: "configuration-fixture-trace", occurredAt: stamp(),
  });
}
function init(scope) {
  const state = { versions: [], events: [], calls: [], name: "Original fixture workspace", revision: 0, active: null };
  const version = addVersion(state, scope, { workspace: { name: state.name } });
  Object.assign(version, { status: "observed", activatedAt: stamp(), validatedAt: stamp(),
    validation: { valid: true, issues: [], validatedAt: stamp(), validatedBy: scope.principalId },
    observation: { state: "verified", detail: "Initial synthetic workspace readback.", observedAt: stamp(), source: "tenants.workspace" },
  });
  state.active = version.id;
  return state;
}
export async function handleConfiguration(req, res, url, { tenant, workspaceId, user, role }) {
  const path = url.pathname;
  if (path !== prefix && !path.startsWith(prefix + "/")) return false;
  if (req.headers["x-expected-workspace-id"] !== workspaceId)
    return send(res, 409, { error: "workspace_changed" });
  if (role !== "admin") return send(res, 403, { error: "forbidden" });
  const scope = { tenantId: tenant, workspaceId, principalId: user };
  const key = JSON.stringify(scope);
  if (!states.has(key)) states.set(key, init(scope));
  const state = states.get(key), suffix = path.slice(prefix.length);
  state.calls.push({ method: req.method, path: suffix });
  const reply = (data, status = 200) => send(res, status, { format: "configuration-lifecycle.v1", scope, asOf: stamp(), data });
  const runtimeRevision = () => hash({ name: state.name, revision: state.revision });
  if (req.method === "GET" && suffix === "/fixture-proof") return send(res, 200, {
    fixture: true, calls: state.calls, versions: state.versions, name: state.name, activeVersionId: state.active,
  });
  if (req.method === "GET" && suffix === "/versions")
    return reply({ versions: state.versions, activeVersionId: state.active, truncated: false });
  if (req.method === "GET" && suffix === "/active")
    return reply({ version: state.versions.find(version => version.id === state.active) ?? null });
  if (req.method === "GET" && suffix === "/audit") return reply({ events: state.events, truncated: false });
  if (req.method === "POST" && suffix === "/drafts") {
    const { payload } = await readBody(req);
    if (!payload || Object.keys(payload).join() !== "workspace" ||
        !payload.workspace || Object.keys(payload.workspace).join() !== "name" ||
        typeof payload.workspace.name !== "string" || !payload.workspace.name.trim() || payload.workspace.name.length > 200)
      return send(res, 400, { error: "invalid_payload" });
    const version = addVersion(state, scope, payload);
    audit(state, scope, version, "configuration.draft.created");
    return reply({ version }, 201);
  }
  if (req.method === "POST" && suffix === "/observe") {
    const version = state.versions.find(version => version.id === state.active);
    if (!version) return send(res, 409, { error: "no_active_version" });
    const verified = version.payload.workspace.name === state.name;
    version.status = verified ? "observed" : "active";
    version.observation = { state: verified ? "verified" : "failed", detail: verified
      ? "Workspace name independently read back from the synthetic owner."
      : "Synthetic workspace state does not match the saved version.", observedAt: stamp(), source: "tenants.workspace" };
    audit(state, scope, version, "configuration.observed");
    return reply({ version, observation: version.observation });
  }
  const match = /^\/versions\/([^/]+)(?:\/(validate|impact|apply|rollback|audit))?$/.exec(suffix);
  const version = match && state.versions.find(version => version.id === match[1]);
  if (!version) return send(res, 404, { error: "version_not_found" });
  if (req.method === "GET" && !match[2]) return reply({ version });
  if (req.method === "GET" && match[2] === "audit")
    return reply({ events: state.events.filter(event => event.targetId === version.id), truncated: false });
  if (req.method === "GET" && match[2] === "impact") return reply({ preview: {
    versionId: version.id, payloadHash: version.payloadHash, activeVersionId: state.active, runtimeRevision: runtimeRevision(),
    changes: state.name === version.payload.workspace.name ? [] : [{ path: "workspace.name", before: state.name, after: version.payload.workspace.name }],
    affectedCapabilities: [], affectedConnections: [], requiresActivation: state.name !== version.payload.workspace.name,
    blockers: version.status === "validated" ? [] : ["Validate a draft before applying it."],
  } });
  if (req.method !== "POST") return send(res, 405, { error: "method_not_allowed" });
  const body = await readBody(req);
  if (match[2] === "validate" && version.status === "draft") {
    version.status = "validated"; version.validatedAt = stamp();
    version.validation = { valid: true, issues: [], validatedAt: version.validatedAt, validatedBy: user };
    audit(state, scope, version, "configuration.validated");
    return reply({ version, validation: version.validation });
  }
  if (match[2] === "apply" && version.status === "validated") {
    if (body.payloadHash !== version.payloadHash || body.expectedActiveVersionId !== state.active ||
        body.expectedRuntimeRevision !== runtimeRevision()) return send(res, 409, { error: "stale_preview" });
    const before = state.versions.find(item => item.id === state.active);
    if (before) { before.status = "superseded"; before.supersededAt = stamp(); }
    version.status = "active"; version.activatedAt = stamp(); state.active = version.id;
    state.name = version.payload.workspace.name; state.revision++;
    audit(state, scope, version, "configuration.applied");
    return reply({ version, applied: true, detail: "Workspace name applied. Independent readback is still required." });
  }
  if (match[2] === "rollback" && version.activatedAt) {
    const draft = addVersion(state, scope, structuredClone(version.payload), version.id);
    audit(state, scope, draft, "configuration.rollback.drafted");
    return reply({ version: draft }, 201);
  }
  return send(res, 409, { error: "invalid_version_state" });
}
