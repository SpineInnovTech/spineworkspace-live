#!/usr/bin/env node
/**
 * seed-customer-zero-registry.mjs — controlled Customer Zero registry bootstrap.
 *
 * Seeds the durable Capability Fabric (platform.* via Integration Management's
 * registry API) from the DERIVED connected state — never a static wishlist:
 *
 *   host(devin) → github     : repo.read, repo.pr.read
 *   host(devin) → cloudflare-api : infrastructure.inspect
 *   host(devin) → neon       : db.branch.manage
 *   host(devin) → descope    : identity.user.manage
 *   host(devin) → host-native: connector.discover, action.execute,
 *                              deployment.drift.verify
 *   spine-canonical / spine-cache reads: support.ticket.read, crm.account.read,
 *     crm.opportunity.read, crm.task.read, email.thread.read
 *
 * Safeguards honored: idempotent upserts (ON CONFLICT), tenant/workspace scoped,
 * explicit source_kind/route/risk/scopes, no implicit write capability, no host
 * capability beyond the Devin bindings that exist live, no static fallback.
 *
 * Usage:
 *   wrangler dev --remote --env prod   (services/integration-management-mcp)
 *   SERVICE_SECRET=… node scripts/bootstrap/seed-customer-zero-registry.mjs
 *
 * spine.connection_binding has no registry API endpoint (read-only via
 * listBindings); those rows are applied via SQL — see BINDING_SQL printed by
 * this script (or scripts/sql/cz_connection_bindings.sql).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const BASE = process.env.REGISTRY_BASE_URL ?? "http://127.0.0.1:8790";
const SERVICE_SECRET = process.env.SERVICE_SECRET;
const TENANT = "iw-customer-zero";
const WORKSPACE = "iw-customer-zero";

if (!SERVICE_SECRET) {
  console.error("SERVICE_SECRET required (vault: iw-providers/prod/SERVICE_SECRET)");
  process.exit(1);
}

const registry = JSON.parse(
  readFileSync(join(root, "config/capabilities/capability-registry.json"), "utf8")
);
const semanticById = Object.fromEntries(
  registry.semantic_capabilities.map((c) => [c.id, c])
);

const toSemanticPayload = (id) => {
  const c = semanticById[id];
  if (!c) throw new Error(`semantic capability not in canonical registry: ${id}`);
  return {
    id: c.id,
    domain: c.domain,
    name: c.name,
    description: c.description,
    inputSchema: c.input_schema,
    outputSchema: c.output_schema,
    semanticIntent: c.semantic_intent,
    evidenceRequirements: c.evidence_requirements ?? [],
    policyRefs: c.policy_refs ?? [],
  };
};

// Host-native verification capability — proven live (host:devin executed it
// 2026-09-29) but absent from the static registry file.
const DEPLOYMENT_DRIFT_VERIFY = {
  id: "deployment.drift.verify",
  domain: "engineering",
  name: "Verify deployment drift",
  description:
    "Verify a deployment's actual state against its declared intent and report drift evidence.",
  inputSchema: { type: "object", additionalProperties: true },
  semanticIntent: "verify deployment state matches declared intent",
  evidenceRequirements: ["source_provenance"],
  policyRefs: ["capability.read.default"],
};

// ── Host connection bindings (applied via SQL — no API endpoint exists) ─────
const BINDINGS = [
  {
    id: "cnb_cz_devin_host",
    host: "devin",
    provider: "devin",
    transport: "mcp",
    scopes: ["connector.discover", "action.execute", "deployment.drift.verify"],
  },
  {
    id: "cnb_cz_devin_github",
    host: "devin",
    provider: "github",
    transport: "host_api",
    scopes: ["repo.read", "repo.pr.read"],
  },
  {
    id: "cnb_cz_devin_cloudflare_api",
    host: "devin",
    provider: "cloudflare-api",
    transport: "host_api",
    scopes: ["infrastructure.inspect"],
  },
  {
    id: "cnb_cz_devin_neon",
    host: "devin",
    provider: "neon",
    transport: "host_api",
    scopes: ["db.branch.manage"],
  },
  {
    id: "cnb_cz_devin_descope",
    host: "devin",
    provider: "descope",
    transport: "host_api",
    scopes: ["identity.user.manage"],
  },
];

// ── Tool capabilities ────────────────────────────────────────────────────────
const hostTool = ({ id, capabilityId, provider, operation, transport, riskClass }) => ({
  tool: {
    id,
    capabilityId,
    provider,
    version: "1",
    connectionType: provider,
    operation,
    inputSchema: { type: "object", additionalProperties: true },
    riskClass,
    reversibility: riskClass === "read" ? "reversible" : "compensatable",
    effectSignature: {
      kind: capabilityId.split(".")[0],
      operation: riskClass === "read" ? "read" : "write",
      targetType: capabilityId,
    },
    scopes: [capabilityId],
    enabled: true,
    sourceKind: "host",
    route: "mcp_pool",
    transport,
  },
  registration: {
    sourceKind: "host",
    registrationOrigin: "canonical_seed",
    reviewStatus: "approved",
  },
});

const HOST_TOOLS = [
  hostTool({ id: "tool:host:devin:devin:connector.discover", capabilityId: "connector.discover", provider: "devin", operation: "devin.connector.discover", transport: "mcp", riskClass: "read" }),
  hostTool({ id: "tool:host:devin:devin:action.execute", capabilityId: "action.execute", provider: "devin", operation: "devin.action.execute", transport: "mcp", riskClass: "high" }),
  hostTool({ id: "tool:host:devin:devin:deployment.drift.verify", capabilityId: "deployment.drift.verify", provider: "devin", operation: "devin.deployment.drift.verify", transport: "mcp", riskClass: "read" }),
  hostTool({ id: "tool:host:devin:github:repo.read", capabilityId: "repo.read", provider: "github", operation: "github.repo.read", transport: "host_api", riskClass: "read" }),
  hostTool({ id: "tool:host:devin:github:repo.pr.read", capabilityId: "repo.pr.read", provider: "github", operation: "github.repo.pr.read", transport: "host_api", riskClass: "read" }),
  hostTool({ id: "tool:host:devin:cloudflare-api:infrastructure.inspect", capabilityId: "infrastructure.inspect", provider: "cloudflare-api", operation: "cloudflare-api.infrastructure.inspect", transport: "host_api", riskClass: "read" }),
  hostTool({ id: "tool:host:devin:neon:db.branch.manage", capabilityId: "db.branch.manage", provider: "neon", operation: "neon.db.branch.manage", transport: "host_api", riskClass: "high" }),
  hostTool({ id: "tool:host:devin:descope:identity.user.manage", capabilityId: "identity.user.manage", provider: "descope", operation: "descope.identity.user.manage", transport: "host_api", riskClass: "high" }),
];

// Spine canonical + cache reads — fields copied verbatim from
// packages/capability/src/catalog.ts so the durable row equals the catalog row.
const spineTool = (capabilityId, plane /* "spine-canonical" | "spine-cache" */, opPrefix, inputSchema, effectKind, targetType) => ({
  tool: {
    id: `spine.${plane === "spine-cache" ? "cache." : ""}${capabilityId}@1`,
    capabilityId,
    provider: "spine",
    version: "1",
    connectionType: "spine_native",
    operation: `${opPrefix}.${capabilityId}`,
    inputSchema,
    riskClass: "read",
    reversibility: "reversible",
    effectSignature: { kind: effectKind, operation: "read", targetType },
    scopes: ["spine:read"],
    enabled: true,
    sourceKind: plane,
    route: "spine_plane",
    transport: "local",
  },
  registration: {
    sourceKind: plane,
    registrationOrigin: "canonical_seed",
    reviewStatus: "approved",
  },
});

const accountInput = {
  type: "object",
  required: ["accountId"],
  properties: { accountId: { type: "string", minLength: 1 } },
};
const threadInput = { type: "object", required: ["threadId"], properties: { threadId: { type: "string" } } };

const SPINE_READS = [
  { capabilityId: "crm.account.read", inputSchema: accountInput, kind: "crm_account", target: "spine_account" },
  { capabilityId: "crm.opportunity.read", inputSchema: accountInput, kind: "crm_opportunity", target: "spine_opportunity" },
  { capabilityId: "support.ticket.read", inputSchema: accountInput, kind: "support_ticket", target: "spine_ticket" },
  { capabilityId: "crm.task.read", inputSchema: accountInput, kind: "crm_task", target: "spine_task" },
  { capabilityId: "email.thread.read", inputSchema: threadInput, kind: "email_thread", target: "spine_thread" },
];

const SPINE_TOOLS = SPINE_READS.flatMap((r) => [
  spineTool(r.capabilityId, "spine-canonical", "spine.read", r.inputSchema, r.kind, r.target),
  spineTool(r.capabilityId, "spine-cache", "spine.cache", r.inputSchema, r.kind, r.target),
]);

// ── Routes (capability → connection binding) ────────────────────────────────
const hostRoute = (capabilityId, bindingId, toolOp, transport, riskClass, requiresApproval) => ({
  route: {
    routeId: `cr_${TENANT}_${bindingId.replace(/^cnb_cz_/, "")}_${capabilityId}`,
    capabilityId,
    connectionBindingId: bindingId,
    toolOrActionName: toolOp,
    transport,
    riskClass,
    requiresApproval,
    allowedRoles: [],
    allowedTaskTypes: [],
  },
});

const ROUTES = [
  hostRoute("connector.discover", "cnb_cz_devin_host", "devin.connector.discover", "mcp", "read", false),
  hostRoute("action.execute", "cnb_cz_devin_host", "devin.action.execute", "mcp", "internal_write", true),
  hostRoute("deployment.drift.verify", "cnb_cz_devin_host", "devin.deployment.drift.verify", "mcp", "read", false),
  hostRoute("repo.read", "cnb_cz_devin_github", "github.repo.read", "host_api", "read", false),
  hostRoute("repo.pr.read", "cnb_cz_devin_github", "github.repo.pr.read", "host_api", "read", false),
  hostRoute("infrastructure.inspect", "cnb_cz_devin_cloudflare_api", "cloudflare-api.infrastructure.inspect", "host_api", "read", false),
  hostRoute("db.branch.manage", "cnb_cz_devin_neon", "neon.db.branch.manage", "host_api", "external_write", true),
  hostRoute("identity.user.manage", "cnb_cz_devin_descope", "descope.identity.user.manage", "host_api", "external_write", true),
];

// Semantic set = every capability that has a seeded tool or route.
const SEMANTIC_IDS = [
  "connector.discover",
  "action.execute",
  "repo.read",
  "repo.pr.read",
  "infrastructure.inspect",
  "db.branch.manage",
  "identity.user.manage",
  ...SPINE_READS.map((r) => r.capabilityId),
];

async function post(path, body, extraHeaders = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-service-secret": SERVICE_SECRET,
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`POST ${path} -> ${res.status}: ${text.slice(0, 200)}`);
  return text;
}

const results = { semantic: [], tool: [], route: [] };

for (const id of SEMANTIC_IDS) {
  await post("/api/v1/capability-registry/semantic", { capability: toSemanticPayload(id) });
  results.semantic.push(id);
}
await post("/api/v1/capability-registry/semantic", { capability: DEPLOYMENT_DRIFT_VERIFY });
results.semantic.push(DEPLOYMENT_DRIFT_VERIFY.id);

for (const t of [...HOST_TOOLS, ...SPINE_TOOLS]) {
  await post("/api/v1/capability-registry/tool", t);
  results.tool.push(t.tool.id);
}

const routeHeaders = { "x-tenant-id": TENANT, "x-workspace-id": WORKSPACE };
for (const r of ROUTES) {
  await post("/api/v1/capability-registry/route", r, routeHeaders);
  results.route.push(r.route.routeId);
}

// Emit the connection_binding SQL (idempotent upsert) — apply via Neon console
// or MCP run_sql against the platform database.
const bindingValues = BINDINGS.map(
  (b) =>
    `('${b.id}','${TENANT}','${WORKSPACE}','${b.host}','${b.provider}','${b.transport}','active',` +
    `ARRAY[${b.scopes.map((s) => `'${s}'`).join(",")}],'1','healthy',ARRAY['one-access.host'])`
).join(",\n  ");
const bindingSql = `INSERT INTO spine.connection_binding
  (id, tenant_id, workspace_id, host, provider, transport, authorization_status,
   granted_scopes, capability_version, health, policy_refs)
VALUES
  ${bindingValues}
ON CONFLICT (id) DO UPDATE SET
  authorization_status = EXCLUDED.authorization_status,
  granted_scopes = EXCLUDED.granted_scopes,
  health = EXCLUDED.health,
  capability_version = EXCLUDED.capability_version,
  updated_at = now();`;
writeFileSync(join(root, "scripts/sql/cz_connection_bindings.sql"), bindingSql + "\n");
console.log(JSON.stringify({ seeded: results, bindingsSql: "scripts/sql/cz_connection_bindings.sql" }, null, 1));
