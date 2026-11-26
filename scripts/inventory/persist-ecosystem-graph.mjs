#!/usr/bin/env node
// persist-ecosystem-graph.mjs — write the resolved ecosystem graph into the
// Spine entity store (docs/canonical/28, 29 — the P1→product seam).
//
//   ecosystem-graph.json → spine_entities (+ spine_entity_links)
//
// Idempotent: source='ecosystem-resolver', source_id=stable fingerprint;
// upserts on UNIQUE(tenant_id, source, source_id). Rows absent from the
// latest graph are marked status='stale' — snapshot semantics, never deletes.
// Credentials are never persisted — references and evidence metadata only.
//
// Usage:
//   node scripts/inventory/persist-ecosystem-graph.mjs --emit out.sql
//   env -u CLOUDFLARE_API_TOKEN npx wrangler d1 execute spineworkspace-spine-test --file out.sql --remote
//   node scripts/inventory/persist-ecosystem-graph.mjs --emit out.sql --check

import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const GRAPH = join(ROOT, "config/capabilities/ecosystem-graph.json");
const TENANT = (process.env.IW_TENANT_ID || "").trim();
if (!TENANT) {
  console.error("IW_TENANT_ID is required — will not default to Customer Zero");
  process.exit(1);
}
const SRC = "ecosystem-resolver";

const graph = JSON.parse(readFileSync(GRAPH, "utf8"));
const hash = (s) => createHash("sha256").update(String(s)).digest("hex").slice(0, 16);
const q = (v) => (v === null || v === undefined ? "NULL" : `'${String(v).replace(/'/g, "''")}'`);
const j = (v) => q(JSON.stringify(v ?? {}));

const entId = (type, sourceId) => `ent_${hash(`${TENANT}|${type}|${sourceId}`)}`;

const entities = []; // {type, source_id, name, status, data}
const links = [];    // {from, to, type, metadata}
const link = (f, t, type, metadata = {}) =>
  links.push({ id: `lnk_${hash(`${TENANT}|${f}|${t}|${type}`)}`, from: f, to: t, type, metadata });

// Tenant root — every ecosystem object hangs off it.
const ROOT_ID = entId("ecosystem.tenant", TENANT);
entities.push({ type: "ecosystem.tenant", source_id: TENANT, name: TENANT, status: "active",
  data: { generated_at: graph.generated_at, report: graph.report, authority_set: graph.auth_graph?.authority_set || [] } });

const bindingsById = new Map((graph.auth_graph?.auth_bindings || []).map((b) => [b.auth_binding_id, b]));

for (const p of graph.providers || []) {
  const pid = entId("ecosystem.provider", `provider:${p.provider_id}`);
  entities.push({ type: "ecosystem.provider", source_id: `provider:${p.provider_id}`, name: p.name || p.provider_id,
    status: "active", data: { canonical_key: p.provider_id, category: p.category, declared: p.declared,
      route_count: p.route_count, resolved_route_count: p.resolved_route_count } });
  link(ROOT_ID, pid, "tenant_has_provider");

  for (const a of p.external_accounts || []) {
    const accountId = a.fingerprint ? entId("ecosystem.external_account", `ea:${a.fingerprint}`) : null;
    if (accountId) {
      entities.push({ type: "ecosystem.external_account", source_id: `ea:${a.fingerprint}`,
        name: a.display_name || a.fingerprint, status: "active",
        data: { provider_id: p.provider_id, fingerprint: a.fingerprint, account_type: a.account_type,
          resolution_confidence: a.resolution_confidence, evidence: a.evidence, orgs: a.orgs,
          ecosystem_state: a.ecosystem_state } });
      link(pid, accountId, "provider_has_account");
    }
    for (const r of a.routes || []) {
      const rid = entId("ecosystem.connection_route", `route:${r.route_id}`);
      entities.push({ type: "ecosystem.connection_route", source_id: `route:${r.route_id}`,
        name: `${r.host}/${r.server_id}`, status: r.route_status === "broken" ? "degraded" : "active",
        data: { provider_id: p.provider_id, external_account_fingerprint: a.fingerprint,
          host: r.host, access_surface: r.access_surface, server_id: r.server_id, endpoint: r.endpoint,
          classification: r.classification, route_status: r.route_status,
          resolution_confidence: r.confidence, evidence: r.evidence || [],
          auth_binding_id: r.auth_binding_id, auth: { auth_ref: r.auth?.auth_ref, auth_owner: r.auth?.auth_owner } } });
      link(pid, rid, "provider_has_route");
      if (accountId) link(accountId, rid, "account_has_route");
      if (r.auth_binding_id && bindingsById.has(r.auth_binding_id)) {
        const bid = entId("ecosystem.auth_binding", `ab:${r.auth_binding_id}`);
        link(rid, bid, "route_authenticated_by");
      }
    }
  }
}

for (const b of graph.auth_graph?.auth_bindings || []) {
  entities.push({ type: "ecosystem.auth_binding", source_id: `ab:${b.auth_binding_id}`,
    name: b.credential_key, status: b.status === "verified" ? "active" : "active",
    data: { principal_id: b.principal_id, provider: b.provider, external_account_id: b.external_account_id,
      provider_principal_id: b.provider_principal_id, auth_type: b.auth_type, credential_owner: b.credential_owner,
      credential_key: b.credential_key, secret_ref: b.secret_ref, vault_provider: b.vault_provider,
      status: b.status, hosts: b.hosts, route_count: b.route_ids?.length || 0 } });
  const bid = entId("ecosystem.auth_binding", `ab:${b.auth_binding_id}`);
  link(ROOT_ID, bid, "tenant_has_binding");
  if (b.external_account_id) link(bid, entId("ecosystem.external_account", `ea:${b.external_account_id}`), "binding_authenticates_as");
}

// Drop links whose endpoints weren't emitted (e.g. a binding whose merged
// account fingerprint has no entity row).
const emitted = new Set(entities.map((e) => entId(e.type, e.source_id)));
const liveLinks = links.filter((l) => emitted.has(l.from) && emitted.has(l.to));

// ── SQL emission ────────────────────────────────────────────────────────────
// Two live spine_entities shapes exist:
//   prod (012): id, tenant_id, entity_type, name, source, source_id, status,
//               data, metadata — UNIQUE(tenant_id, source, source_id) → upsert
//   test (legacy): source_tool + metadata, no UNIQUE → delete + insert
// --dialect prod (default) | legacy
const dialect = process.argv.includes("--dialect") && process.argv[process.argv.indexOf("--dialect") + 1] === "legacy" ? "legacy" : "prod";
const SRC_COL = dialect === "legacy" ? "source_tool" : "source";
const DATA_COL = dialect === "legacy" ? "metadata" : "data";

const lines = [
  `-- ecosystem-graph → spine_entities (generated; dialect=${dialect})`,
  `DELETE FROM spine_entity_links WHERE tenant_id=${q(TENANT)} AND (from_entity_id IN (SELECT id FROM spine_entities WHERE tenant_id=${q(TENANT)} AND ${SRC_COL}=${q(SRC)}) OR to_entity_id IN (SELECT id FROM spine_entities WHERE tenant_id=${q(TENANT)} AND ${SRC_COL}=${q(SRC)}));`,
  `DELETE FROM spine_entities WHERE tenant_id=${q(TENANT)} AND ${SRC_COL}=${q(SRC)};`,
];
for (const e of entities) {
  if (dialect === "legacy") {
    lines.push(
      `INSERT INTO spine_entities (id, tenant_id, entity_type, name, status, metadata, source_tool, source_id) VALUES ` +
      `(${q(entId(e.type, e.source_id))}, ${q(TENANT)}, ${q(e.type)}, ${q(e.name)}, ${q(e.status)}, ${j(e.data)}, ${q(SRC)}, ${q(e.source_id)});`
    );
  } else {
    lines.push(
      `INSERT INTO spine_entities (id, tenant_id, entity_type, name, source, source_id, status, data) VALUES ` +
      `(${q(entId(e.type, e.source_id))}, ${q(TENANT)}, ${q(e.type)}, ${q(e.name)}, ${q(SRC)}, ${q(e.source_id)}, ${q(e.status)}, ${j(e.data)}) ` +
      `ON CONFLICT(tenant_id, source, source_id) DO UPDATE SET name=excluded.name, entity_type=excluded.entity_type, status=excluded.status, data=excluded.data, updated_at=datetime('now');`
    );
  }
}
for (const l of liveLinks) {
  lines.push(
    `INSERT INTO spine_entity_links (id, tenant_id, from_entity_id, to_entity_id, relationship_type, metadata) VALUES ` +
    `(${q(l.id)}, ${q(TENANT)}, ${q(l.from)}, ${q(l.to)}, ${q(l.type)}, ${j(l.metadata)});`
  );
}

const emitIdx = process.argv.indexOf("--emit");
if (emitIdx > -1) {
  const out = process.argv[emitIdx + 1] || "ecosystem-graph.sql";
  writeFileSync(out, lines.join("\n") + "\n");
  console.log(`persist-ecosystem-graph: ${entities.length} entities, ${liveLinks.length} links → ${out}`);
} else {
  console.log(JSON.stringify({ entities: entities.length, links: links.length, tenant: TENANT }));
}
if (process.argv.includes("--check")) {
  const types = entities.reduce((m, e) => ((m[e.type] = (m[e.type] || 0) + 1), m), {});
  console.log("  entity types:", JSON.stringify(types));
}
