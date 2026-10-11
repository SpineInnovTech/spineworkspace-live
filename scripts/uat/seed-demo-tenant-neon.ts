#!/usr/bin/env tsx
/**
 * Seeded UAT — copy the DEMO tenant fixture into the canonical Neon TEST plane.
 *
 * The D1 seed (seed-demo-tenant.ts) feeds the Work projections. The Business
 * Context landing reads the canonical Neon plane instead (gateway-test →
 * SPINE spineworkspace-spine-test → spine.kpi_records / signal_records /
 * work_records), and composed projections read Business Context KPIs from
 * spine.kpi_records. This script mirrors the same fixture there, for the demo
 * tenant only.
 *
 *   UAT_NEON_TEST_URL=… pnpm exec tsx scripts/uat/seed-demo-tenant-neon.ts --counts   # read-only
 *   UAT_NEON_TEST_URL=… pnpm exec tsx scripts/uat/seed-demo-tenant-neon.ts --apply    # idempotent upsert
 *   UAT_NEON_TEST_URL=… pnpm exec tsx scripts/uat/seed-demo-tenant-neon.ts --reset    # delete ONLY demo rows
 *   pnpm exec tsx scripts/uat/seed-demo-tenant-neon.ts --print-sql                     # touch nothing
 *
 * Get the URL without echoing it, e.g.
 *   UAT_NEON_TEST_URL="$(neonctl connection-string cz-test --project-id long-lake-80169625 \
 *     --role-name neondb_owner --database-name neondb --pooled)"
 *
 * Guards: the URL must target the pinned cz-test endpoint (the origin of the
 * gateway-test Hyperdrive `integratewise-neon-test`), never the prod pool; the
 * URL is never printed; every write statement must name the demo tenant and
 * none may name Customer Zero; --reset deletes by exact demo tenant id only.
 * Rows are fixture-marked (ids `demo-uat-…`, metadata {"is_demo":true,
 * "source":"uat_seed"}, source_system `uat_seed`).
 */

import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import {
  ACCOUNTS,
  AT_RISK,
  CONTACT,
  DEMO,
  DEMO_OWNER_DESCOPE_PRINCIPAL,
  FIXTURE,
  GOAL,
  KPI,
  SIGNALS,
  TASK,
  TICKET,
  WORK,
  acctId,
  renewalId,
} from "./seed-demo-tenant";
import { assertNotProd, sqlLiteral } from "./test-lane-d1";

/** cz-test compute endpoint (iw-evolutional-memory) — the only allowed target. */
export const NEON_TEST_ENDPOINT = "ep-floral-mode-awdkcrir";
/** @deprecated import DEMO_OWNER_DESCOPE_PRINCIPAL from seed-demo-tenant.ts */
export const DEMO_OWNER_PRINCIPAL = DEMO_OWNER_DESCOPE_PRINCIPAL;
const CUSTOMER_ZERO = /customer-zero|customer_zero/i;
const DOMAIN = "CustomerSuccess";

const L = sqlLiteral;
const T = L(DEMO.tenantId);
const J = (value: unknown) => `${L(JSON.stringify(value))}::jsonb`;
const now = new Date();
const iso = (d: Date) => d.toISOString();
const days = (n: number) => new Date(now.getTime() + n * 86_400_000);

function upsert(table: string, row: Record<string, string>, conflict: string, keep: string[] = []): string {
  const cols = Object.keys(row);
  const updates = cols
    .filter((c) => !conflict.split(",").map((x) => x.trim()).includes(c) && !keep.includes(c))
    .map((c) => `${c} = EXCLUDED.${c}`);
  // A conflicting row may only be updated when it already belongs to the demo
  // tenant — an id collision can never re-home another tenant's record.
  const owner = table === "platform.tenants" ? `${table}.id` : `${table}.tenant_id`;
  return `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${cols.map((c) => row[c]).join(", ")}) ON CONFLICT (${conflict}) DO UPDATE SET ${updates.join(", ")} WHERE ${owner} = ${T};`;
}

function entity(canonicalId: string, type: string, name: string, data: Record<string, unknown>): string {
  return upsert(
    "spine.entities",
    {
      tenant_id: T,
      canonical_id: L(canonicalId),
      entity_type: L(type),
      version: "1",
      status: "'active'",
      name: L(name),
      domain: L(DOMAIN),
      industry: "'saas'",
      data: J({ ...data, ...FIXTURE }),
      metadata: J(FIXTURE),
      provenance: J({ source: "uat_seed", fixture: FIXTURE.fixture }),
      created_by: "'uat_seed'",
      updated_at: "now()",
    },
    "tenant_id, canonical_id, version"
  );
}

export function buildNeonSeedSql(): string {
  const out: string[] = [];
  out.push(
    upsert(
      "platform.tenants",
      {
        id: T,
        canonical_id: T,
        name: L(DEMO.label),
        slug: "'demo-uat-acme'",
        status: "'active'",
        settings: J({ ...FIXTURE, label: DEMO.label, workspace_id: DEMO.workspaceId }),
        updated_at: "now()",
      },
      "id"
    )
  );

  // KPI — the GRR observation behind the "Hold GRR at 92%+" goal.
  out.push(
    upsert(
      "spine.kpi_records",
      {
        id: L(KPI.id),
        kpi_id: L(KPI.id),
        tenant_id: T,
        workspace_id: L(DEMO.workspaceId),
        domain: L(DOMAIN),
        metric_name: L(KPI.name),
        metric_key: "'grr'",
        description: L(`${GOAL.name} — measured on the renewal book`),
        entity_type: "'portfolio'",
        value: String(KPI.current),
        previous_value: "90.1",
        unit: L(KPI.unit),
        target_value: String(KPI.target),
        target_type: "'minimum'",
        warning_threshold: "90",
        critical_threshold: "85",
        trend: "'down'",
        direction: "'higher_is_better'",
        status: "'at_risk'",
        period: "'2026-H2'",
        last_calculated_at: L(iso(days(-1))),
        freshness_at: L(iso(now)),
        source_system: "'uat_seed'",
        source_record_id: L(KPI.id),
        owner_id: L(DEMO_OWNER_PRINCIPAL),
        metadata: J({ ...FIXTURE, goal_id: GOAL.id, goal_name: GOAL.name }),
        updated_at: "now()",
      },
      "kpi_id"
    )
  );

  const signalShape: Record<string, { baseline: number | null; current: number | null; deltaPct: number | null; explanation: string }> = {
    "usage-drop": { baseline: 100, current: 59, deltaPct: -41, explanation: "Weekly active usage fell 41% over the last four weeks at Northwind." },
    "champion-left": { baseline: null, current: null, deltaPct: null, explanation: "Northwind's executive champion left; no replacement sponsor is engaged." },
    "nps-dip": { baseline: 42, current: 18, deltaPct: -57.1, explanation: "Globex NPS dropped from 42 to 18 after the Q3 rollout." },
  };
  for (const s of SIGNALS) {
    const shape = signalShape[s.key];
    const signalId = `${DEMO.prefix}acme-signal-${s.key}`;
    out.push(
      upsert(
        "spine.signal_records",
        {
          id: L(signalId),
          signal_id: L(signalId),
          tenant_id: T,
          workspace_id: L(DEMO.workspaceId),
          signal_type: L(s.kind),
          domain: L(DOMAIN),
          entity_type: "'account'",
          entity_id: L(acctId(s.account)),
          severity: L(s.severity),
          priority: L(s.severity === "high" ? "high" : "medium"),
          direction: "'down'",
          status: "'active'",
          baseline_value: L(shape.baseline),
          current_value: L(shape.current),
          delta: shape.baseline !== null && shape.current !== null ? String(shape.current - shape.baseline) : "NULL",
          delta_percent: L(shape.deltaPct),
          impact: J({ summary: `${s.account.name} renewal at risk`, arr_at_risk: s.account.arr }),
          affected_entities: J([acctId(s.account), renewalId(s.account)]),
          source_kpi_id: s.account === AT_RISK ? L(KPI.id) : "NULL",
          source_system: "'uat_seed'",
          source_record_id: L(signalId),
          owner_id: L(DEMO_OWNER_PRINCIPAL),
          metadata: J({ ...FIXTURE, title: s.name, explanation: shape.explanation, account_name: s.account.name }),
          last_seen_at: L(iso(days(-2))),
          updated_at: "now()",
        },
        "signal_id"
      )
    );
  }

  const work = (row: { id: string; type: string; title: string; objective: string; status: string; priority: string; dueInDays: number; next: string; related: string[] }) =>
    upsert(
      "spine.work_records",
      {
        id: L(row.id),
        work_id: L(row.id),
        tenant_id: T,
        workspace_id: L(DEMO.workspaceId),
        work_type: L(row.type),
        title: L(row.title),
        objective: L(row.objective),
        status: L(row.status),
        priority: L(row.priority),
        owner_id: L(DEMO_OWNER_PRINCIPAL),
        initiator: "'uat_seed'",
        current_holder: L(DEMO_OWNER_PRINCIPAL),
        related_entity_ids: J(row.related),
        related_kpi_ids: J([KPI.id]),
        context_contract: J({ department: "account-success", sensitivity_level: "internal", goal_id: GOAL.id, ...FIXTURE }),
        next_action: L(row.next),
        due_at: L(iso(days(row.dueInDays))),
        metadata: J(FIXTURE),
        updated_at: "now()",
      },
      "work_id"
    );
  out.push(
    work({
      id: WORK.id,
      type: "renewal_save",
      title: WORK.name,
      objective: `Protect the Northwind renewal — GRR ${KPI.current}% vs ${KPI.target}% goal`,
      status: "in_progress",
      priority: "urgent",
      dueInDays: 14,
      next: TASK.name,
      related: [acctId(AT_RISK), renewalId(AT_RISK), TICKET.id, CONTACT.id],
    })
  );
  out.push(
    work({
      id: TASK.id,
      type: "task",
      title: TASK.name,
      objective: "Re-establish an executive sponsor at Northwind before the renewal date",
      status: "ready",
      priority: "high",
      dueInDays: 5,
      next: "Send the exec sponsor invite",
      related: [acctId(AT_RISK), CONTACT.id],
    })
  );

  // spine.entities mirrors (entity_type is CHECK-constrained to root concepts).
  for (const a of ACCOUNTS) {
    out.push(
      entity(acctId(a), "Organization", a.name, {
        kind: "account",
        health_score: a.health,
        risk_level: a.risk,
        annual_value: a.arr,
        currency: "USD",
        renewal_date: iso(days(a.renewalInDays)).slice(0, 10),
        stage: a.stage,
        owner_user_id: DEMO_OWNER_PRINCIPAL,
      })
    );
  }
  out.push(entity(CONTACT.id, "Person", CONTACT.name, { kind: "contact", account_id: acctId(CONTACT.account), role: "executive_sponsor" }));
  out.push(entity(GOAL.id, "Objective", GOAL.name, { kind: "goal", target_value: KPI.target, kpi_id: KPI.id, progress_pct: 40 }));
  for (const s of SIGNALS) {
    out.push(entity(`${DEMO.prefix}acme-signal-${s.key}`, "Signal", s.name, { kind: "signal", account_id: acctId(s.account), severity: s.severity }));
  }

  const continuityId = `${DEMO.prefix}acme-continuity-renewal`;
  out.push(
    upsert(
      "spine.continuity_runs",
      {
        id: L(continuityId),
        run_id: L(continuityId),
        tenant_id: T,
        work_id: L(WORK.id),
        current_stage: "'reconciled'",
        status: "'completed'",
        trace_id: L(`${DEMO.prefix}acme-trace-renewal`),
        correlation_id: L(`${DEMO.prefix}acme-corr-renewal`),
        intent_source: "'uat_seed'",
        intent_description: "'Renewal save continuity for Northwind (DEMO)'",
        capability_id: "'salesforce.account.update'",
        reconciliation_state: "'reconciled'",
        metadata: J({ ...FIXTURE, title: "Renewal save continuity (DEMO)" }),
        updated_at: "now()",
      },
      "run_id"
    )
  );

  assertDemoOnly(out);
  return out.join("\n");
}

export function buildNeonResetSql(): string {
  const out = [
    `DELETE FROM spine.continuity_runs WHERE tenant_id = ${T};`,
    `DELETE FROM spine.entities WHERE tenant_id = ${T};`,
    `DELETE FROM spine.work_records WHERE tenant_id = ${T};`,
    `DELETE FROM spine.signal_records WHERE tenant_id = ${T};`,
    `DELETE FROM spine.kpi_records WHERE tenant_id = ${T};`,
    `DELETE FROM platform.tenants WHERE id = ${T};`,
  ];
  assertDemoOnly(out);
  return out.join("\n");
}

export function countsSql(): string {
  return [
    `SELECT 'platform.tenants' AS t, count(*) FROM platform.tenants WHERE id = ${T}`,
    `SELECT 'platform.tenant_users', count(*) FROM platform.tenant_users WHERE tenant_id = ${T}`,
    `SELECT 'spine.kpi_records', count(*) FROM spine.kpi_records WHERE tenant_id = ${T}`,
    `SELECT 'spine.signal_records', count(*) FROM spine.signal_records WHERE tenant_id = ${T}`,
    `SELECT 'spine.work_records', count(*) FROM spine.work_records WHERE tenant_id = ${T}`,
    `SELECT 'spine.entities', count(*) FROM spine.entities WHERE tenant_id = ${T}`,
    // Fingerprint of everything that is NOT the demo tenant — must not move.
    `SELECT 'non_demo_fingerprint', (SELECT count(*) FROM platform.tenants WHERE id <> ${T}) + (SELECT count(*) FROM spine.kpi_records WHERE tenant_id <> ${T}) + (SELECT count(*) FROM spine.signal_records WHERE tenant_id <> ${T}) + (SELECT count(*) FROM spine.work_records WHERE tenant_id <> ${T}) + (SELECT count(*) FROM spine.entities WHERE tenant_id <> ${T})`,
  ].join(" UNION ALL ") + ";";
}

/** Every statement names the demo tenant; none names Customer Zero. */
export function assertDemoOnly(statements: string[]): void {
  for (const sql of statements) {
    if (!sql.includes(T)) throw new Error(`refusing: statement does not name the demo tenant: ${sql.slice(0, 80)}`);
    if (CUSTOMER_ZERO.test(sql)) throw new Error("refusing: statement names Customer Zero");
  }
}

function targetUrl(): string {
  const url = process.env.UAT_NEON_TEST_URL;
  if (!url) throw new Error("UAT_NEON_TEST_URL is required (never printed)");
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    throw new Error("UAT_NEON_TEST_URL is not a URL");
  }
  if (!host.startsWith(`${NEON_TEST_ENDPOINT}`)) {
    throw new Error(`refusing: target is not the pinned Neon TEST endpoint (${NEON_TEST_ENDPOINT})`);
  }
  return url;
}

function psql(sql: string, singleTransaction: boolean): string {
  const args = [targetUrl(), "-X", "-q", "-A", "-t", "-F", "\t", "-v", "ON_ERROR_STOP=1"];
  if (singleTransaction) args.push("-1");
  const res = spawnSync("psql", [...args, "-f", "-"], { input: sql, encoding: "utf-8" });
  if (res.status !== 0) {
    // psql never echoes the conninfo on error; still scrub any URL defensively.
    throw new Error(`psql failed: ${(res.stderr || "").replace(/postgres(ql)?:\/\/\S+/g, "<redacted>").trim()}`);
  }
  return res.stdout;
}

function counts(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const line of psql(countsSql(), false).split("\n")) {
    const [k, v] = line.split("\t");
    if (k) out[k] = Number(v);
  }
  return out;
}

async function main() {
  const argv = process.argv.slice(2);
  assertNotProd(argv);
  const flag = (n: string) => argv.includes(`--${n}`);
  if (flag("print-sql")) {
    console.log(buildNeonSeedSql());
    return;
  }
  const before = counts();
  const report: Record<string, unknown> = { tenant_id: DEMO.tenantId, target: `neon cz-test (${NEON_TEST_ENDPOINT})` };
  if (flag("apply")) {
    psql(buildNeonSeedSql(), true);
    report.action = "seed";
  } else if (flag("reset")) {
    psql(buildNeonResetSql(), true);
    report.action = "reset";
  } else if (!flag("counts")) {
    throw new Error("choose one of --counts | --apply | --reset | --print-sql");
  }
  const after = counts();
  report.counts = after;
  report.non_demo_rows_unchanged = before.non_demo_fingerprint === after.non_demo_fingerprint;
  console.log(JSON.stringify(report, null, 2));
  if (!report.non_demo_rows_unchanged) process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(String(err instanceof Error ? err.message : err));
    process.exit(1);
  });
}
