#!/usr/bin/env node
/**
 * P0.6 live wiring audit — read-only Cloudflare account proof for G08/C03 wiring.
 *
 * Verifies prod gateway CONTEXT_FETCH binding, context-fetch version, and
 * Customer Zero D1 tenant/view registry. Does not invoke signed context:fetch
 * (requires operator auth + CONTEXT_FETCH_ASSERTION_SECRET).
 *
 * Usage:
 *   CLOUDFLARE_API_TOKEN=... node scripts/p0-6-live-wiring-audit.mjs
 *   CLOUDFLARE_API_TOKEN=... node scripts/p0-6-live-wiring-audit.mjs --json
 *   node scripts/p0-6-live-wiring-audit.mjs --from-evidence  # parse last MCP audit artifact
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const fromEvidence = process.argv.includes("--from-evidence");

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID ?? "a1bbbb12a32cdbb68dd170b09fe8b5f3";
const d1Id = "ed1f534a-df1e-4783-8a74-8d6d70d067ff";
const tenant = "iw-customer-zero";

async function cf(path, init = {}) {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token) throw new Error("CLOUDFLARE_API_TOKEN required");
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const body = await res.json();
  if (!body.success) {
    const msg = body.errors?.map((e) => e.message).join("; ") ?? res.statusText;
    throw new Error(msg);
  }
  return body.result;
}

async function d1Query(sql) {
  const result = await cf(`/accounts/${accountId}/d1/database/${d1Id}/query`, {
    method: "POST",
    body: JSON.stringify({ sql }),
  });
  return result?.[0]?.results ?? [];
}

async function auditLive() {
  const gwSettings = await cf(`/accounts/${accountId}/workers/scripts/spineworkspace-gateway/settings`);
  const bindings = gwSettings.bindings ?? [];
  const ctxBinding = bindings.find((b) => b.name === "CONTEXT_FETCH");
  const gwAssertion = bindings.find((b) => b.name === "CONTEXT_FETCH_ASSERTION_SECRET");
  const cfSettings = await cf(
    `/accounts/${accountId}/workers/scripts/spineworkspace-context-fetch/settings`
  );
  const cfBindings = cfSettings.bindings ?? [];
  const cfAssertion = cfBindings.find((b) => b.name === "CONTEXT_FETCH_ASSERTION_SECRET");
  const gwVersions = await cf(
    `/accounts/${accountId}/workers/scripts/spineworkspace-gateway/versions?per_page=1`
  );
  const gwLatest = gwVersions.items?.[0];
  const cfVersions = await cf(
    `/accounts/${accountId}/workers/scripts/spineworkspace-context-fetch/versions?per_page=1`
  );
  const cfLatest = cfVersions.items?.[0];
  const tenants = await d1Query(
    `SELECT tenant_id, id, status FROM tenants WHERE tenant_id='${tenant}' OR id='${tenant}' LIMIT 5`
  );
  const views = await d1Query(
    `SELECT view_id, view_name, department_key, status FROM tenant_view_registry WHERE tenant_id='${tenant}' ORDER BY view_id`
  );
  const entityCount = await d1Query(
    `SELECT COUNT(*) AS cnt FROM entity_spine WHERE tenant_id='${tenant}'`
  );
  const authReady =
    gwAssertion?.secret_name === "CONTEXT_FETCH_ASSERTION_SECRET" &&
    cfAssertion?.secret_name === "CONTEXT_FETCH_ASSERTION_SECRET";
  const ok =
    Boolean(ctxBinding?.service === "spineworkspace-context-fetch") &&
    authReady &&
    tenants.length > 0 &&
    views.length >= 2;
  return {
    audited_at: new Date().toISOString(),
    account_id: accountId,
    gateway: {
      version: gwLatest?.number ?? null,
      version_id: gwLatest?.id ?? null,
      binding_count: bindings.length,
      context_fetch: ctxBinding
        ? { service: ctxBinding.service, environment: ctxBinding.environment }
        : null,
      context_fetch_assertion_secret: gwAssertion
        ? { store_id: gwAssertion.store_id, secret_name: gwAssertion.secret_name }
        : null,
    },
    context_fetch: {
      version: cfLatest?.number ?? null,
      version_id: cfLatest?.id ?? null,
      binding_count: cfBindings.length,
      context_fetch_assertion_secret: cfAssertion
        ? { store_id: cfAssertion.store_id, secret_name: cfAssertion.secret_name }
        : null,
    },
    auth_ready: authReady,
    customer_zero_d1: {
      tenant: tenants[0] ?? null,
      views,
      entity_spine_count: entityCount[0]?.cnt ?? 0,
    },
    wiring_ok: ok,
    boundary:
      "Binding + assertion secret + D1 registry — signed context:fetch invocation still requires operator JWT and live harness.",
  };
}

function loadEvidenceArtifact() {
  const path = join(root, "docs/evidence/2026-10-03/p0-6-live-wiring-audit.json");
  return JSON.parse(readFileSync(path, "utf8"));
}

async function main() {
  let report;
  if (fromEvidence) {
    report = loadEvidenceArtifact();
    report.source = "evidence_artifact";
  } else {
    report = await auditLive();
    report.source = "cloudflare_api";
  }
  if (jsonOut) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log("=== P0.6 live wiring audit (G08/C03) ===");
    console.log(`source: ${report.source}`);
    console.log(`wiring_ok: ${report.wiring_ok}`);
    console.log(
      `gateway: v${report.gateway.version} (${report.gateway.version_id}) bindings=${report.gateway.binding_count}`
    );
    console.log(
      `context_fetch: v${report.context_fetch.version} (${report.context_fetch.version_id})`
    );
    console.log(
      `CONTEXT_FETCH → ${report.gateway.context_fetch?.service ?? "MISSING"}`
    );
    console.log(`auth_ready: ${report.auth_ready}`);
    console.log(
      `CONTEXT_FETCH_ASSERTION_SECRET gateway=${report.gateway.context_fetch_assertion_secret ? "bound" : "MISSING"} context-fetch=${report.context_fetch.context_fetch_assertion_secret ? "bound" : "MISSING"}`
    );
    console.log(
      `D1 tenant: ${report.customer_zero_d1.tenant?.tenant_id ?? "MISSING"} views=${report.customer_zero_d1.views?.length ?? 0}`
    );
    console.log(`entity_spine_count: ${report.customer_zero_d1.entity_spine_count}`);
    console.log(`boundary: ${report.boundary}`);
  }
  process.exit(report.wiring_ok ? 0 : 1);
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(2);
});
