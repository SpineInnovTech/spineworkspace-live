#!/usr/bin/env tsx
/**
 * Seeded UAT — any-user dry run against a TEST-lane gateway for the demo tenant.
 *
 *   UAT_BEARER=<descope session jwt> pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url https://gateway.test.spineworkspace.com
 *   DEMO_AUTH_SECRET=... pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url http://localhost:8799
 *   pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url https://gateway.test.spineworkspace.com --no-auth
 *
 * Auth (first match): $UAT_BEARER (e.g. a Descope test-user session token) →
 * a dev-only demo-harness token signed with $DEMO_AUTH_SECRET for principal
 * `demo-uat-acme` → none (records 401s). Token/secret values are never printed.
 * Refuses prod gateway hosts. Output: JSON step table (PASS / FAIL / BLOCKED).
 */

import { createHmac } from "node:crypto";

const argv = process.argv.slice(2);
const opt = (name: string) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
};
const gatewayUrl = opt("gateway-url");
if (!gatewayUrl) throw new Error("--gateway-url required");
const host = new URL(gatewayUrl).hostname;
if (host === "gateway.spineworkspace.com" || host === "auth.spineworkspace.com" || /spineworkspace-gateway/.test(host)) {
  throw new Error("refusing: prod gateway — Seeded UAT dry run is test-lane only");
}

const DEMO = {
  principalId: "demo-uat-acme",
  email: "owner@demo-uat-acme.example",
  tenantId: "tenant-demo-uat-acme",
  workspaceId: "ws-tenant-demo-uat-acme",
  atRiskAccount: "demo-uat-acme-acct-northwind",
};

function demoToken(secret: string): string {
  const enc = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url");
  const header = enc({ alg: "HS256", typ: "JWT" });
  const payload = enc({ iss: "demo-dev-only", sub: DEMO.principalId, email: DEMO.email, exp: Math.floor(Date.now() / 1000) + 900 });
  return `${header}.${payload}.${createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url")}`;
}

const authMode = argv.includes("--no-auth")
  ? "none"
  : process.env.UAT_BEARER
    ? "bearer"
    : process.env.DEMO_AUTH_SECRET
      ? "demo-harness"
      : "none";
const token =
  authMode === "bearer" ? process.env.UAT_BEARER! : authMode === "demo-harness" ? demoToken(process.env.DEMO_AUTH_SECRET!) : null;

type Verdict = "PASS" | "FAIL" | "BLOCKED";
interface Step {
  step: string;
  method: string;
  path: string;
  http: number | null;
  verdict: Verdict;
  reason: string;
  evidence?: unknown;
}
const steps: Step[] = [];

async function call(method: string, path: string, body?: unknown, extraHeaders: Record<string, string> = {}) {
  const headers: Record<string, string> = { "content-type": "application/json", ...extraHeaders };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(new URL(path, gatewayUrl), {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = text.slice(0, 300);
  }
  return { status: res.status, json };
}

function record(step: string, method: string, path: string, status: number | null, check: () => [Verdict, string, unknown?]) {
  let verdict: Verdict;
  let reason: string;
  let evidence: unknown;
  if (status === 401 && !token) {
    [verdict, reason] = ["BLOCKED", "no session token available on this lane (needs Descope test user or sanctioned test token)"];
  } else {
    [verdict, reason, evidence] = check();
  }
  steps.push({ step, method, path, http: status, verdict, reason, ...(evidence !== undefined ? { evidence } : {}) });
}

const demoIds = (list: unknown): string[] =>
  JSON.stringify(list ?? null).match(/demo-uat-acme-[a-z0-9-]+/g)?.filter((v, i, a) => a.indexOf(v) === i) ?? [];

async function main() {
  {
    const p = "/api/v1/auth/me";
    const r = await call("GET", p);
    record("1. auth/me resolves tenant", "GET", p, r.status, () =>
      r.status === 200 && r.json?.tenant_id === DEMO.tenantId
        ? ["PASS", `tenant_id=${r.json.tenant_id}`]
        : authMode === "demo-harness" && r.status === 401
          ? ["BLOCKED", "auth/me accepts Descope or legacy gateway JWT only; demo-harness token is not an auth/me credential (by design)", r.json]
          : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  {
    const p = "/api/v1/onboarding/workspace";
    const r = await call("POST", p, {});
    record("2. onboarding provisions / returns own tenant", "POST", p, r.status, () =>
      (r.status === 200 || r.status === 201) && r.json?.tenant_id === DEMO.tenantId
        ? ["PASS", `tenant_id=${r.json.tenant_id} created=${r.json.created} workspace_id=${r.json.workspace_id ?? "(not returned on existing-tenant path)"}`, r.json]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  {
    const p = "/api/v1/workbench/actor";
    const r = await call("GET", p);
    record("3. workbench actor carries provisioned workspace", "GET", p, r.status, () =>
      r.status === 200 && r.json?.tenant_id === DEMO.tenantId && r.json?.workspace_id === DEMO.workspaceId
        ? ["PASS", `workspace_id=${r.json.workspace_id} roles=${JSON.stringify(r.json.roles)}`, r.json]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  {
    const p = "/api/v1/workspace/profile";
    const r = await call("GET", p);
    record("4. Work profile (tenant_spine_config + workspaces)", "GET", p, r.status, () =>
      r.status === 200 && r.json?.workspace?.id === DEMO.workspaceId && r.json?.department === "account-success"
        ? ["PASS", `workspace=${r.json.workspace.id} department=${r.json.department} role=${r.json.role}`, r.json]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  const view = "accounts";
  const projection = "account-success";
  let activeEntityId: string | null = null;
  {
    const p = `/api/v1/projections/profile?view=${view}&projection=${projection}`;
    const r = await call("GET", p);
    activeEntityId = r.json?.profile?.dimensions?.activeEntityId ?? null;
    record("5. Work projection profile resolves (Work list entry)", "GET", p, r.status, () =>
      r.status === 200 && r.json?.profile?.status === "configured"
        ? [
            activeEntityId === DEMO.atRiskAccount && r.json.profile.dimensions?.workspaceId === DEMO.workspaceId ? "PASS" : "FAIL",
            `status=configured workspaceId=${r.json.profile.dimensions?.workspaceId} activeEntityId=${activeEntityId}`,
            { dimensions: r.json.profile.dimensions, selectedView: r.json.profile.selectedView?.id },
          ]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  {
    const p = `/api/v1/projections/compose/${projection}?view=${view}&projection=${projection}`;
    const r = await call("GET", p);
    const ids = demoIds(r.json?.workbench?.entities);
    record("6. Work list compose shows seeded entities", "GET", p, r.status, () =>
      r.status === 200 && ids.includes(DEMO.atRiskAccount)
        ? ["PASS", `${ids.length} demo entities in composed Work view`, { ids, workspace_id: r.json?.workbench?.workspace_id, source_tenants: r.json?.metadata?.source_tenants }]
        : ["FAIL", `unexpected ${r.status}; demo ids=${ids.length}`, typeof r.json === "object" ? { error: r.json?.error, keys: Object.keys(r.json ?? {}) } : r.json]
    );
  }
  const contextBody = (scopes: string[]) => ({
    projection: { projectionId: projection, viewId: view },
    selection: { entityId: activeEntityId ?? DEMO.atRiskAccount, entityType: "account" },
    requestedScopes: scopes,
    relationshipDepth: 1,
    returnState: {
      route: `/workspace/work/${projection}/${view}`,
      projectionId: projection,
      selectionId: activeEntityId ?? DEMO.atRiskAccount,
      ownerId: activeEntityId ?? DEMO.atRiskAccount,
    },
  });
  {
    const p = "/api/v1/context:fetch";
    const r = await call("POST", p, contextBody(["entity", "evidence", "capabilities"]));
    const text = JSON.stringify(r.json ?? "");
    record("7. Context Assembly (Work page call: entity+evidence)", "POST", p, r.status, () =>
      r.status === 200 && text.includes("Northwind Logistics (DEMO)")
        ? ["PASS", "anchor entity assembled from entity_spine with seeded evidence", { contextId: r.json?.contextId, anchor: r.json?.entity?.displayLabel ?? r.json?.entity?.label, evidenceRefs: (text.match(/uat_seed:\/\/[^"]+/g) ?? []).length }]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  {
    const p = "/api/v1/context:fetch";
    const r = await call("POST", p, contextBody(["entity", "relationships"]));
    const ids = demoIds(r.json);
    record("8. Context Assembly relationships (ticket + contact)", "POST", p, r.status, () =>
      r.status === 200 && ids.includes("demo-uat-acme-ticket-sla-breach")
        ? ["PASS", `related demo entities: ${ids.filter((i) => i !== DEMO.atRiskAccount).join(", ")}`]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  {
    const p = "/api/v1/pipeline/entities?limit=5";
    const r = await call("GET", p);
    record("9. Dashboard creamy entities (D1 spine_entities)", "GET", p, r.status, () =>
      r.status === 200 && demoIds(r.json).length > 0
        ? ["PASS", `${demoIds(r.json).length} demo entities`]
        : ["FAIL", `unexpected ${r.status}`, typeof r.json === "string" ? r.json.slice(0, 200) : r.json]
    );
  }
  {
    const p = "/api/v1/workbench/actor";
    const r = await call("GET", p, undefined, { "x-tenant-id": "iw-customer-zero" });
    record("10. Isolation: demo session cannot claim Customer Zero", "GET", p, r.status, () =>
      r.status === 403 ? ["PASS", "Tenant mismatch → 403"] : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  console.log(JSON.stringify({ gateway: gatewayUrl, auth_mode: authMode, tenant_id: DEMO.tenantId, ran_at: new Date().toISOString(), steps }, null, 2));
}

main().catch((err) => {
  console.error(String(err instanceof Error ? err.message : err));
  process.exit(1);
});
