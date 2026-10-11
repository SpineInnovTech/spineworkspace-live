#!/usr/bin/env tsx
/**
 * Seeded UAT — one clearly-labelled DEMO tenant on the TEST lane only.
 *
 * Proves the any-user path (signup → onboarding → Work → renewal-risk) with
 * fixture data. It is NOT Customer Zero and NOT formal UAT data.
 *
 *   pnpm exec tsx scripts/uat/seed-demo-tenant.ts --oauth            # seed / re-seed (idempotent)
 *   pnpm exec tsx scripts/uat/seed-demo-tenant.ts --oauth --skip-provision  # domain SQL + Descope bind only
 *   pnpm exec tsx scripts/uat/seed-demo-tenant.ts --oauth --counts   # row counts only
 *   pnpm exec tsx scripts/uat/seed-demo-tenant.ts --oauth --reset    # delete ONLY demo-tenant rows
 *   pnpm exec tsx scripts/uat/seed-demo-tenant.ts --print-sql        # print domain SQL, touch nothing
 *
 * Provisioning goes through the gateway's real onboarding function
 * (`provisionExternalWorkspace`, the code behind POST /api/v1/onboarding/workspace)
 * with the demo principal `demo-uat-acme`; the tenant id is therefore derived by
 * that code: `tenant-demo-uat-acme`, workspace `ws-tenant-demo-uat-acme`.
 * `--provision=gateway --gateway-url <url>` calls the HTTP endpoint instead,
 * signing a dev-only demo-harness token with $DEMO_AUTH_SECRET (never printed);
 * that only works against a gateway that has DEMO_AUTH_SECRET provisioned.
 *
 * Direct SQL is used only for domain data with no write API yet: accounts,
 * renewals, health signals, a ticket, a goal + KPI, entity_spine mirrors,
 * relationships/evidence, the renewal-risk view registry rows and the owner
 * active Work focus. Every row is fixture-marked: ids start `demo-uat-`,
 * metadata/attributes carry {"is_demo":true,"source":"uat_seed"}, source
 * columns say `uat_seed`.
 *
 * Guards: test D1 only (name + pinned uuid verified via `wrangler d1 info`),
 * refuses prod env/args, every write statement must name the demo tenant and
 * none may name Customer Zero. --reset deletes by exact demo tenant id only.
 */

import { createHmac } from "node:crypto";
import { pathToFileURL } from "node:url";
import { provisionExternalWorkspace } from "../../services/gateway/src/external-workspace";
import {
  assertNotProd,
  executeFile,
  query,
  sqlLiteral,
  workspaceDbAdapter,
  type D1Options,
} from "./test-lane-d1";

/** Descope TEST project principal for owner@demo-uat-acme.example (see 0003_bind_demo_owner_descope_principal.sql). */
export const DEMO_OWNER_DESCOPE_PRINCIPAL = "U3KIod3JhSNoudyQxZmyTESVJwRJ";

export const DEMO = {
  principalId: "demo-uat-acme",
  email: "owner@demo-uat-acme.example",
  tenantId: "tenant-demo-uat-acme",
  workspaceId: "ws-tenant-demo-uat-acme",
  label: "Acme Robotics — DEMO (Seeded UAT fixture)",
  prefix: "demo-uat-",
} as const;

export const FIXTURE = { is_demo: true, source: "uat_seed", fixture: "seeded-uat-demo-tenant.v1" };

const argv = process.argv.slice(2);
const flag = (name: string) => argv.includes(`--${name}`);
const option = (name: string) => {
  const hit = argv.find((a) => a.startsWith(`--${name}=`));
  if (hit) return hit.slice(name.length + 3);
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
};

const opts: D1Options = { oauth: flag("oauth") };

// ── fixture model ────────────────────────────────────────────────────────────
const now = new Date();
const iso = (d: Date) => d.toISOString();
const days = (n: number) => new Date(now.getTime() + n * 86_400_000);
export const id = (suffix: string) => `${DEMO.prefix}acme-${suffix}`;

export interface Account {
  key: string;
  name: string;
  health: number;
  risk: "high" | "medium" | "low";
  arr: number;
  renewalInDays: number;
  stage: string;
}
export const ACCOUNTS: Account[] = [
  { key: "northwind", name: "Northwind Logistics (DEMO)", health: 38, risk: "high", arr: 184000, renewalInDays: 21, stage: "at_risk" },
  { key: "globex", name: "Globex Retail (DEMO)", health: 64, risk: "medium", arr: 92000, renewalInDays: 55, stage: "watch" },
  { key: "initech", name: "Initech Health (DEMO)", health: 86, risk: "low", arr: 128000, renewalInDays: 140, stage: "healthy" },
];
export const AT_RISK = ACCOUNTS[0];
export const acctId = (a: Account) => id(`acct-${a.key}`);
export const renewalId = (a: Account) => id(`renewal-${a.key}`);

export const SIGNALS = [
  { key: "usage-drop", account: AT_RISK, name: "Weekly active usage down 41% (DEMO)", severity: "high", kind: "usage_decline", value: -41 },
  { key: "champion-left", account: AT_RISK, name: "Executive champion left the account (DEMO)", severity: "high", kind: "champion_change", value: 1 },
  { key: "nps-dip", account: ACCOUNTS[1], name: "NPS dropped from 42 to 18 (DEMO)", severity: "medium", kind: "sentiment", value: 18 },
];
export const TICKET = { id: id("ticket-sla-breach"), name: "P1 escalation: shipment API timeouts, SLA breached twice (DEMO)", account: AT_RISK };
export const CONTACT = { id: id("contact-cfo"), name: "Dana Ortiz, VP Operations (DEMO)", account: AT_RISK };
export const GOAL = { id: id("goal-grr"), name: "Hold gross revenue retention at 92%+ this half (DEMO)" };
export const KPI = { id: id("kpi-grr"), name: "Gross revenue retention (DEMO)", target: 92, current: 87.5, unit: "%" };
export const WORK = { id: id("work-renewal-save"), name: "Renewal save plan: Northwind Logistics (DEMO)" };
export const TASK = { id: id("task-exec-call"), name: "Book exec sponsor call with Northwind before renewal (DEMO)" };

/** Providers the workbench runtime wiring can actually activate. Not a catalog. */
export const DEMO_CONNECTED_PROVIDERS = ["salesforce", "slack"] as const;

export const PLATFORM_FIXTURES = [
  { key: "knowledge-renewal-brief", type: "knowledge", name: "Northwind renewal brief (DEMO)", summary: "Weekly active usage is down 41% and the executive champion has left. Renewal is in 21 days." },
  { key: "model-workspace", type: "ai_model", name: "Workspace reasoning model (DEMO)", summary: "Bound for this tenant's workbench. Not a public model catalog." },
  { key: "agent-renewal", type: "agent", name: "Renewal desk agent (DEMO)", summary: "Account-success actor for the Northwind renewal. Listed with AI Models." },
  { key: "automation-digest", type: "automation", name: "Renewal risk digest (DEMO)", summary: "Daily digest of at-risk renewals for the demo workspace." },
  { key: "pipeline-health", type: "pipeline", name: "Account health normalize (DEMO)", summary: "Normalize account health into Spine before the renewal view reads it." },
  { key: "govern-renewal", type: "governance_decision", name: "Approve renewal save plan (DEMO)", summary: "Pending decision on the Northwind renewal save. Not yet approved." },
  { key: "runtime-workbench", type: "runtime", name: "Workbench runtime binding (DEMO)", summary: "Runtime plane bound for this tenant. Automation and pipelines use it." },
  { key: "mcp-spine", type: "mcp_server", name: "Spine MCP binding (DEMO)", summary: "MCP binding recorded for this tenant. The pool service is a separate read." },
  { key: "continuity-renewal", type: "continuity", name: "Renewal save continuity (DEMO)", summary: "Continuity recorded in Spine for the Northwind renewal save." },
  { key: "obs-assembly", type: "observability_signal", name: "Context assembly latency (DEMO)", summary: "Last context assembly for this tenant completed within the freshness window." },
] as const;

// ── SQL generation ───────────────────────────────────────────────────────────
const L = sqlLiteral;
const T = L(DEMO.tenantId);
const WS = DEMO.workspaceId;
const OWNER = DEMO.principalId;

function upsert(table: string, row: Record<string, unknown>, conflict: string[]): string {
  const cols = Object.keys(row);
  const updates = cols.filter((c) => !conflict.includes(c)).map((c) => `${c} = excluded.${c}`);
  return `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${cols.map((c) => L(row[c])).join(", ")}) ON CONFLICT(${conflict.join(", ")}) DO UPDATE SET ${updates.join(", ")};`;
}

function spineEntity(row: {
  id: string;
  type: string;
  name: string;
  status?: string;
  meta: Record<string, unknown>;
}): string {
  const metadata = { ...row.meta, ...FIXTURE, workspace: "ACCOUNT_SUCCESS", workspaceId: WS, tenant_id: DEMO.tenantId };
  return upsert(
    "spine_entities",
    {
      id: row.id,
      tenant_id: DEMO.tenantId,
      entity_type: row.type,
      name: row.name,
      status: row.status ?? "active",
      metadata: JSON.stringify(metadata),
      data: JSON.stringify(metadata),
      source_tool: "uat_seed",
      source: "uat_seed",
      source_id: row.id,
      created_at: iso(now),
      updated_at: iso(now),
    },
    ["id"]
  );
}

function entitySpine(row: {
  id: string;
  type: string;
  key: string;
  label: string;
  lifecycle: string;
  attributes: Record<string, unknown>;
}): string {
  return upsert(
    "entity_spine",
    {
      entity_spine_id: row.id,
      tenant_id: DEMO.tenantId,
      canonical_type: row.type,
      canonical_key: row.key,
      display_label: row.label,
      lifecycle_state: row.lifecycle,
      owner_user_id: OWNER,
      primary_workspace_id: WS,
      attributes_json: JSON.stringify({ ...row.attributes, workspaceId: WS, ownerUserId: OWNER, isDemo: true, source: "uat_seed" }),
      classifications_json: JSON.stringify(["uat_seed", "demo"]),
      source_summary_json: JSON.stringify({ sources: ["uat_seed"], ...FIXTURE }),
      created_at: iso(now),
      updated_at: iso(now),
      deleted_at: null,
    },
    ["entity_spine_id"]
  );
}

function link(from: string, to: string, type: string): string {
  return upsert(
    "spine_entity_links",
    {
      id: id(`link-${from.replace(DEMO.prefix + "acme-", "")}-${type}-${to.replace(DEMO.prefix + "acme-", "")}`),
      tenant_id: DEMO.tenantId,
      from_entity_id: from,
      to_entity_id: to,
      relationship_type: type,
      metadata: JSON.stringify(FIXTURE),
      created_at: iso(now),
    },
    ["id"]
  );
}

export function buildDomainSql(tables: Set<string>, tenantColumns: Set<string>): string {
  const out: string[] = [];

  // Labels on rows created by onboarding (only rows of the demo tenant).
  const tenantSets = [
    `name = ${L(DEMO.label)}`,
    `metadata = ${L(JSON.stringify(FIXTURE))}`,
    `settings = ${L(JSON.stringify({ ...FIXTURE, label: DEMO.label }))}`,
    `updated_at = ${L(iso(now))}`,
  ];
  if (tenantColumns.has("tenant_id")) tenantSets.push(`tenant_id = ${T}`);
  if (tenantColumns.has("tenant_slug")) tenantSets.push(`tenant_slug = ${T}`);
  out.push(`UPDATE tenants SET ${tenantSets.join(", ")} WHERE id = ${T};`);
  out.push(
    `UPDATE tenant_users SET name = 'Demo UAT Owner', metadata = ${L(JSON.stringify({ ...FIXTURE, org_role: "owner", department: "account-success" }))}, updated_at = ${L(iso(now))} WHERE tenant_id = ${T} AND id = ${L(OWNER)};`
  );
  out.push(
    `UPDATE workspaces SET name = 'Acme Demo Workspace (Seeded UAT)', settings = ${L(JSON.stringify({ ...FIXTURE, provisioned_by: "onboarding" }))}, updated_at = ${L(iso(now))} WHERE tenant_id = ${T} AND id = ${L(WS)};`
  );
  out.push(
    `UPDATE tenant_spine_config SET domains = '["account-success"]', industry = 'saas', department = 'account-success', org_type = 'B2B SaaS', company_size = '50-200', user_type = 'account_success', connected_connectors = ${L(JSON.stringify(DEMO_CONNECTED_PROVIDERS))}, connector_configs = ${L(JSON.stringify(Object.fromEntries(DEMO_CONNECTED_PROVIDERS.map((provider) => [provider, { flowType: "A", ...FIXTURE }]))))}, twin_context = ${L(JSON.stringify({ ...FIXTURE, strategic_priorities: ["renewal retention"], business_context: { focus_domains: ["account-success"] } }))}, updated_at = ${L(iso(now))} WHERE tenant_id = ${T};`
  );

  // spine_entities: Work list / dashboard / MCP get_goals|get_kpis|get_work.
  for (const a of ACCOUNTS) {
    out.push(spineEntity({
      id: acctId(a), type: "account", name: a.name,
      meta: { health_score: a.health, risk_level: a.risk, annual_value: a.arr, currency: "USD", renewal_date: iso(days(a.renewalInDays)).slice(0, 10), stage: a.stage, owner_user_id: OWNER },
    }));
    out.push(spineEntity({
      id: renewalId(a), type: "renewal", name: `Renewal: ${a.name}`,
      meta: { account_id: acctId(a), amount: a.arr, currency: "USD", target_date: iso(days(a.renewalInDays)).slice(0, 10), stage: a.stage, probability: a.risk === "high" ? 0.35 : a.risk === "medium" ? 0.7 : 0.95 },
    }));
  }
  for (const s of SIGNALS) {
    out.push(spineEntity({
      id: id(`signal-${s.key}`), type: "signal", name: s.name,
      meta: { account_id: acctId(s.account), severity: s.severity, signal_kind: s.kind, value: s.value, measured_at: iso(days(-2)) },
    }));
  }
  out.push(spineEntity({ id: TICKET.id, type: "ticket", name: TICKET.name, status: "open", meta: { account_id: acctId(TICKET.account), priority: "p1", severity: "high", sla_due_at: iso(days(-1)) } }));
  out.push(spineEntity({ id: CONTACT.id, type: "person", name: CONTACT.name, meta: { account_id: acctId(CONTACT.account), role: "executive_sponsor", email: "dana.ortiz@northwind.example" } }));
  out.push(spineEntity({ id: GOAL.id, type: "goal", name: GOAL.name, meta: { target_date: iso(days(120)).slice(0, 10), progress_pct: 40 } }));
  out.push(spineEntity({ id: KPI.id, type: "kpi", name: KPI.name, meta: { goal_id: GOAL.id, target_value: KPI.target, current_value: KPI.current, unit: KPI.unit, measured_at: iso(days(-1)) } }));
  out.push(spineEntity({ id: WORK.id, type: "work", name: WORK.name, status: "active", meta: { account_id: acctId(AT_RISK), goal_id: GOAL.id, kpi_id: KPI.id, owner_user_id: OWNER } }));
  out.push(spineEntity({ id: TASK.id, type: "task", name: TASK.name, status: "pending", meta: { account_id: acctId(AT_RISK), work_id: WORK.id, priority: "high", due_date: iso(days(5)).slice(0, 10) } }));

  for (const fixture of PLATFORM_FIXTURES) {
    out.push(spineEntity({
      id: id(fixture.key),
      type: fixture.type,
      name: fixture.name,
      meta: { summary: fixture.summary, owner_user_id: OWNER },
    }));
  }

  if (tables.has("tenant_integrations")) {
    for (const provider of DEMO_CONNECTED_PROVIDERS) {
      out.push(upsert("tenant_integrations", {
        id: id(`integration-${provider}`),
        tenant_id: DEMO.tenantId,
        provider_config_key: provider,
        nango_connection_id: id(`conn-${provider}`),
        status: "active",
        created_by: OWNER,
        workspace_id: WS,
        metadata: JSON.stringify({ ...FIXTURE, displayName: `${provider} (DEMO)`, authType: "oauth2" }),
        created_at: iso(now),
        updated_at: iso(now),
      }, ["tenant_id", "provider_config_key"]));
    }
  }
  if (tables.has("tenant_connections")) {
    for (const provider of DEMO_CONNECTED_PROVIDERS) {
      out.push(upsert("tenant_connections", {
        id: id(`fabric-${provider}`),
        tenant_id: DEMO.tenantId,
        workspace_id: WS,
        connector_id: provider,
        connection_type: "oauth",
        provider,
        granted_scopes: "[]",
        status: "healthy",
        owner_actor_id: OWNER,
        last_checked_at: iso(now),
        created_at: iso(now),
        updated_at: iso(now),
      }, ["id"]));
    }
  }

  for (const a of ACCOUNTS) out.push(link(renewalId(a), acctId(a), "renewal_of"));
  for (const s of SIGNALS) out.push(link(id(`signal-${s.key}`), acctId(s.account), "signal_for"));
  out.push(link(TICKET.id, acctId(AT_RISK), "ticket_for"));
  out.push(link(CONTACT.id, acctId(AT_RISK), "contact_of"));
  out.push(link(KPI.id, GOAL.id, "measures"));
  out.push(link(WORK.id, acctId(AT_RISK), "work_on"));
  out.push(link(WORK.id, GOAL.id, "advances"));
  out.push(link(TASK.id, WORK.id, "task_of"));

  // entity_spine: what Context Assembly (context-fetch) reads.
  for (const a of ACCOUNTS) {
    out.push(entitySpine({
      id: acctId(a), type: "account", key: `uat_seed:account:${a.key}`, label: a.name, lifecycle: a.stage,
      attributes: { healthScore: a.health, riskLevel: a.risk, annualValue: a.arr, currency: "USD", renewalDate: iso(days(a.renewalInDays)).slice(0, 10) },
    }));
    out.push(entitySpine({
      id: renewalId(a), type: "renewal", key: `uat_seed:renewal:${a.key}`, label: `Renewal: ${a.name}`, lifecycle: a.stage,
      attributes: { accountId: acctId(a), amount: a.arr, renewalDate: iso(days(a.renewalInDays)).slice(0, 10) },
    }));
  }
  for (const s of SIGNALS) {
    out.push(entitySpine({
      id: id(`signal-${s.key}`), type: "signal", key: `uat_seed:signal:${s.key}`, label: s.name, lifecycle: "open",
      attributes: { accountId: acctId(s.account), severity: s.severity, signalKind: s.kind, value: s.value },
    }));
  }
  out.push(entitySpine({ id: TICKET.id, type: "ticket", key: "uat_seed:ticket:sla-breach", label: TICKET.name, lifecycle: "open", attributes: { accountId: acctId(AT_RISK), status: "open", priority: "p1" } }));
  out.push(entitySpine({ id: CONTACT.id, type: "contact", key: "uat_seed:contact:cfo", label: CONTACT.name, lifecycle: "active", attributes: { accountId: acctId(AT_RISK), role: "executive_sponsor" } }));
  out.push(entitySpine({ id: GOAL.id, type: "objective", key: "uat_seed:objective:grr", label: GOAL.name, lifecycle: "active", attributes: { progressPct: 40 } }));
  out.push(entitySpine({ id: KPI.id, type: "kpi", key: "uat_seed:kpi:grr", label: KPI.name, lifecycle: "active", attributes: { objectiveId: GOAL.id, targetValue: KPI.target, currentValue: KPI.current, unit: KPI.unit } }));

  if (tables.has("spine_relationships")) {
    const rel = (key: string, source: string, type: string, target: string) =>
      upsert("spine_relationships", {
        relationship_id: id(`rel-${key}`), tenant_id: DEMO.tenantId, source_spine_id: source, relationship_type: type, target_spine_id: target,
        directionality: "directed", strength: 1, relationship_data_json: JSON.stringify({ relationshipClass: "uat_seed", ...FIXTURE }),
        provenance_json: JSON.stringify(FIXTURE), valid_from: "2026-10-06T00:00:00.000Z", valid_to: null, created_at: iso(now),
      }, ["relationship_id"]);
    out.push(rel("northwind-ticket", acctId(AT_RISK), "ticket", TICKET.id));
    out.push(rel("northwind-contact", acctId(AT_RISK), "contact", CONTACT.id));
  }
  if (tables.has("source_links")) {
    for (const [entity, label] of [[acctId(AT_RISK), AT_RISK.name], [TICKET.id, TICKET.name], [acctId(ACCOUNTS[1]), ACCOUNTS[1].name]] as const) {
      out.push(upsert("source_links", {
        source_link_id: id(`src-${entity.replace(DEMO.prefix + "acme-", "")}`), tenant_id: DEMO.tenantId, entity_spine_id: entity,
        source_type: "fixture", source_layer: "uat_seed", source_ref: `uat_seed://${DEMO.tenantId}/${entity}`, source_timestamp_ref: iso(now),
        link_reason: "seeded UAT fixture evidence", relevance_confidence: 1, linked_by: "uat_seed", is_primary: 1, display_label: `${label} — fixture record`,
        preview_text: "Seeded UAT demo fixture. Not customer data.", source_metadata_json: JSON.stringify(FIXTURE), created_at: iso(now), expires_at: null,
      }, ["source_link_id"]));
    }
  }

  // Renewal-risk view registry rows (same contract as the CZ package, demo package id).
  const view = (viewId: string, department: string, name: string, anchors: string[], relations: object, allowed: string[]) =>
    upsert("tenant_view_registry", {
      tenant_id: DEMO.tenantId, view_id: viewId, view_version: 1, package_id: "demo-uat-renewal-risk", department_key: department, view_name: name,
      ui_pattern: "table", root_entity_type: anchors[0], route_template: `/workspace/work/${department}/${viewId}`,
      accepted_anchor_types_json: JSON.stringify(anchors),
      data_contract_json: JSON.stringify({ allowedRoles: ["member", "admin", "owner", "founder"] }),
      projection_query_json: JSON.stringify({ rowPolicy: { mode: "workspace_and_principal", workspaceField: "workspaceId", principalField: "ownerUserId", principalRestrictedRoles: ["member"] } }),
      fetch_plan_json: JSON.stringify({ relations }),
      field_projection_json: JSON.stringify({ allowed, sections: ["externalIdentities", "provenance", "evidence", "knownRelationships", "unresolvedLinks", "uncertainties"], sensitive: [] }),
      action_projection_json: "{}", memory_policy_json: JSON.stringify({ scopes: ["tenant", "workspace"], promotion: "governed" }),
      evidence_policy_json: JSON.stringify({ requireSourceLinks: true }), cache_policy_json: "{}",
      freshness_policy_json: JSON.stringify({ liveWithinMinutes: 15, recentWithinHours: 24 }), status: "active", created_at: iso(now), updated_at: iso(now),
    }, ["tenant_id", "view_id", "view_version"]);
  out.push(view("accounts", "account-success", "Accounts (DEMO)", ["account"], { depth: 2, types: ["contact", "ticket"], maximumNodes: 25 },
    ["entityId", "canonicalType", "displayLabel", "lifecycleState", "attributes.healthScore", "attributes.renewalDate", "attributes.riskLevel", "attributes.annualValue", "attributes.ownerUserId", "attributes.isDemo"]));
  out.push(view("tickets", "support", "Tickets (DEMO)", ["ticket", "account"], { depth: 1, types: ["account"], maximumNodes: 10 },
    ["entityId", "canonicalType", "displayLabel", "lifecycleState", "attributes.status", "attributes.priority", "attributes.accountId", "attributes.isDemo"]));

  // Owner's active Work focus → projection activeEntityId → Work page context:fetch.
  out.push(upsert("active_work_context", {
    tenant_id: DEMO.tenantId, user_id: OWNER, context_id: id("ctx-focus"), role: "owner", department: "account-success",
    route: "/workspace/work/account-success/accounts", view_id: "accounts", context_type: "active_entity", entity_type: "account",
    entity_id: acctId(AT_RISK), work_id: WORK.id, event_type: "entity_focus_set", event_id: id("evt-focus"), occurred_at: iso(now),
    correlation_id: id("corr-focus"), metadata: JSON.stringify(FIXTURE), updated_at: iso(now), expires_at: iso(days(30)),
  }, ["tenant_id", "user_id"]));

  // Strategic Hub (workflow BFF) goal/KPI rows.
  if (tables.has("decide_data")) {
    out.push(upsert("decide_data", { id: id("decide-goal-grr"), tenant_id: DEMO.tenantId, type: "goal", name: GOAL.name, status: "active", owner: OWNER, due_date: iso(days(120)).slice(0, 10), progress: 40, category: "retention", data: JSON.stringify({ ...FIXTURE, spine_id: GOAL.id }), source_tool: "uat_seed", source_id: GOAL.id, tags: '["uat_seed","demo"]', created_at: iso(now), updated_at: iso(now) }, ["id"]));
    out.push(upsert("decide_data", { id: id("decide-kpi-grr"), tenant_id: DEMO.tenantId, type: "kpi", name: KPI.name, status: "active", owner: OWNER, progress: Math.round((KPI.current / KPI.target) * 100), category: "retention", data: JSON.stringify({ ...FIXTURE, spine_id: KPI.id, target_value: KPI.target, current_value: KPI.current, unit: KPI.unit }), source_tool: "uat_seed", source_id: KPI.id, tags: '["uat_seed","demo"]', created_at: iso(now), updated_at: iso(now) }, ["id"]));
  }
  return out.join("\n");
}

/** Rebind seeded owner + continuity rows to the live Descope principal (idempotent). */
export function buildDescopeOwnerBindSql(): string {
  const tid = sqlLiteral(DEMO.tenantId);
  const placeholder = sqlLiteral(DEMO.principalId);
  const descope = sqlLiteral(DEMO_OWNER_DESCOPE_PRINCIPAL);
  return [
    `DELETE FROM active_work_context WHERE tenant_id = ${tid} AND user_id = ${descope} AND EXISTS (SELECT 1 FROM active_work_context WHERE tenant_id = ${tid} AND user_id = ${placeholder});`,
    `UPDATE tenant_users SET principal_id = ${descope}, updated_at = datetime('now') WHERE tenant_id = ${tid} AND (principal_id = ${placeholder} OR id = ${placeholder});`,
    `UPDATE active_work_context SET user_id = ${descope} WHERE tenant_id = ${tid} AND user_id = ${placeholder};`,
    `UPDATE decide_data SET owner = ${descope} WHERE tenant_id = ${tid} AND owner = ${placeholder};`,
    `UPDATE entity_spine SET owner_user_id = ${descope} WHERE tenant_id = ${tid} AND owner_user_id = ${placeholder};`,
    `UPDATE entity_spine SET attributes_json = replace(attributes_json, '"demo-uat-acme"', '"U3KIod3JhSNoudyQxZmyTESVJwRJ"') WHERE tenant_id = ${tid} AND instr(attributes_json, '"demo-uat-acme"') > 0;`,
    `UPDATE spine_entities SET metadata = replace(metadata, '"demo-uat-acme"', '"U3KIod3JhSNoudyQxZmyTESVJwRJ"'), data = replace(data, '"demo-uat-acme"', '"U3KIod3JhSNoudyQxZmyTESVJwRJ"') WHERE tenant_id = ${tid} AND (instr(metadata, '"demo-uat-acme"') > 0 OR instr(data, '"demo-uat-acme"') > 0);`,
  ].join("\n");
}

/** Tables a demo tenant can have rows in (seeded or written at runtime). Child tables first. */
export const RESET_TABLES = [
  // Runtime artifacts written under the demo tenant by the dry run (context-fetch persists these).
  "context_invalidation_events",
  "view_context_snapshots",
  "source_links",
  "external_identities",
  "spine_relationships",
  "memory_entries",
  "entity_context_unresolved_links",
  "entity_context_uncertainties",
  "evidence_bound_ai_outputs",
  "entity360_projection_snapshots",
  "context_gateway_assertion_nonces",
  "spine_entity_links",
  "entity_spine",
  "spine_entities",
  "active_work_context",
  "tenant_view_registry",
  "decide_data",
  "tenant_integrations",
  "tenant_connections",
  "workspaces",
  "tenant_spine_config",
  "tenant_users",
];

export const COUNT_TABLES = [
  "tenants",
  "tenant_users",
  "workspaces",
  "tenant_spine_config",
  "spine_entities",
  "spine_entity_links",
  "entity_spine",
  "spine_relationships",
  "source_links",
  "tenant_view_registry",
  "active_work_context",
  "decide_data",
];

function listTables(): Set<string> {
  return new Set(query("SELECT name FROM sqlite_master WHERE type='table'", opts).map((r) => String(r.name)));
}

function columns(table: string): Set<string> {
  return new Set(query(`PRAGMA table_info(${table})`, opts).map((r) => String(r.name)));
}

/** One row of scalar subqueries (D1 caps compound SELECT terms). */
function scalarCounts(subqueries: Record<string, string>): Record<string, number> {
  const select = Object.entries(subqueries)
    .map(([key, sql]) => `(${sql}) AS "${key}"`)
    .join(", ");
  const row = query(`SELECT ${select}`, opts)[0] ?? {};
  return Object.fromEntries(Object.keys(subqueries).map((k) => [k, Number(row[k])]));
}

function counts(tables: Set<string>): Record<string, number | null> {
  const present = COUNT_TABLES.filter((t) => tables.has(t));
  const got = scalarCounts(
    Object.fromEntries(
      present.map((t) => [
        t,
        t === "tenants"
          ? `SELECT COUNT(*) FROM tenants WHERE id = ${T}`
          : `SELECT COUNT(*) FROM ${t} WHERE tenant_id = ${T}`,
      ])
    )
  );
  const out: Record<string, number | null> = {};
  for (const t of COUNT_TABLES) out[t] = tables.has(t) ? got[t] : null;
  return out;
}

function customerZeroFingerprint(tables: Set<string>): Record<string, number> {
  const watched = ["tenant_users", "spine_entities", "entity_spine", "tenant_view_registry", "active_work_context", "workspaces", "tenant_spine_config"].filter((t) => tables.has(t));
  return scalarCounts(
    Object.fromEntries(
      watched.map((t) => [t, `SELECT COUNT(*) FROM ${t} WHERE tenant_id = 'iw-customer-zero'`])
    )
  );
}

function signDemoToken(secret: string): string {
  const enc = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url");
  const header = enc({ alg: "HS256", typ: "JWT" });
  const payload = enc({ iss: "demo-dev-only", sub: DEMO.principalId, email: DEMO.email, exp: Math.floor(Date.now() / 1000) + 600 });
  const sig = createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url");
  return `${header}.${payload}.${sig}`;
}

async function provision(): Promise<Record<string, unknown>> {
  const mode = option("provision") ?? "function";
  if (mode === "gateway") {
    const url = option("gateway-url");
    const secret = process.env.DEMO_AUTH_SECRET;
    if (!url || !secret) throw new Error("--provision=gateway needs --gateway-url and $DEMO_AUTH_SECRET");
    if (/gateway\.spineworkspace\.com|spineworkspace-gateway/.test(url)) throw new Error("refusing: prod gateway url");
    const res = await fetch(new URL("/api/v1/onboarding/workspace", url), {
      method: "POST",
      headers: { Authorization: `Bearer ${signDemoToken(secret)}`, "content-type": "application/json" },
      body: "{}",
    });
    const body = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!res.ok || body?.tenant_id !== DEMO.tenantId) {
      throw new Error(`onboarding endpoint returned ${res.status} ${JSON.stringify(body)}`);
    }
    return { mode, status: res.status, ...body };
  }
  if (mode !== "function") throw new Error(`unknown --provision=${mode}`);
  const result = await provisionExternalWorkspace(
    workspaceDbAdapter(DEMO.tenantId, DEMO.principalId, opts),
    { userId: DEMO.principalId, email: DEMO.email, name: "Demo UAT Owner" }
  );
  if (result.tenantId !== DEMO.tenantId || result.workspaceId !== DEMO.workspaceId) {
    throw new Error(`provisioning produced unexpected ids ${JSON.stringify(result)}`);
  }
  return { mode, ...result };
}

function reset(tables: Set<string>): string {
  const statements = RESET_TABLES.filter((t) => tables.has(t)).map((t) => `DELETE FROM ${t} WHERE tenant_id = ${T};`);
  statements.push(`DELETE FROM tenants WHERE id = ${T};`);
  return statements.join("\n");
}

async function main() {
  assertNotProd(argv);
  if (flag("print-sql")) {
    console.log(buildDomainSql(new Set(["spine_relationships", "source_links", "decide_data"]), new Set(["tenant_id", "tenant_slug"])));
    return;
  }
  const tables = listTables();
  const czBefore = customerZeroFingerprint(tables);
  const report: Record<string, unknown> = { tenant_id: DEMO.tenantId, workspace_id: DEMO.workspaceId, principal_id: DEMO.principalId, d1: "integratewise-spine-test (a57dcbee-…)" };

  if (flag("counts")) {
    report.counts = counts(tables);
  } else if (flag("reset")) {
    executeFile(reset(tables), DEMO.tenantId, opts);
    report.action = "reset";
    report.counts_after = counts(tables);
  } else {
    if (flag("skip-provision")) {
      report.provision = { skipped: true, reason: "existing demo tenant" };
    } else {
      report.provision = await provision();
    }
    executeFile(buildDomainSql(tables, columns("tenants")), DEMO.tenantId, opts);
    executeFile(buildDescopeOwnerBindSql(), DEMO.tenantId, opts);
    report.action = "seed";
    report.counts_after = counts(tables);
  }
  const czAfter = customerZeroFingerprint(tables);
  report.customer_zero_rows_unchanged = JSON.stringify(czBefore) === JSON.stringify(czAfter);
  report.customer_zero_fingerprint = czAfter;
  console.log(JSON.stringify(report, null, 2));
  if (!report.customer_zero_rows_unchanged) process.exitCode = 2;
}

export function resetSql(tables: Set<string>): string {
  return reset(tables);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(String(err instanceof Error ? err.message : err));
    process.exit(1);
  });
}
