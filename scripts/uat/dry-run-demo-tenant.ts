#!/usr/bin/env tsx
/**
 * Seeded UAT — any-user dry run against a TEST-lane gateway for the demo tenant.
 *
 *   UAT_BEARER=<descope session jwt> pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url https://gateway.test.spineworkspace.com
 *   pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url https://gateway.test.spineworkspace.com --no-auth
 *   UAT_BEARER=<fresh user jwt> pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url … --persona new
 *
 * Personas: `demo` (default) — the seeded demo owner must RESUME into the
 * Northwind Work. `new` — any fresh authorized user: entry ⇒ onboard/resume,
 * own tenant, and every Work surface is 200 + an explicit empty state (never
 * 403 forbidden_view / 404); creates the first manual Work and assembles
 * context on it. Isolation steps (Customer Zero, demo tenant) stay 403.
 *
 * Auth (first match): $UAT_BEARER (e.g. a Descope test-user session token) →
 * none (records 401s). Self-signed demo-harness tokens are decommissioned.
 * Refuses prod gateway hosts. Output: JSON step table (PASS / FAIL / BLOCKED).
 */

import { join } from "node:path";

const argv = process.argv.slice(2);
const opt = (name: string) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
};
const gatewayUrl = opt("gateway-url");
const persona = (opt("persona") ?? "demo") as "demo" | "new";
if (persona !== "demo" && persona !== "new") throw new Error("--persona must be demo or new");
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

let authMode: "bearer" | "none" = argv.includes("--no-auth")
  ? "none"
  : process.env.UAT_BEARER
    ? "bearer"
    : "none";
let token: string | null = authMode === "bearer" ? process.env.UAT_BEARER!.trim() : null;

async function initAuth() {
  if (token || authMode === "none" || argv.includes("--no-auth")) return;
  const mgmtKey = process.env.DESCOPE_MANAGEMENT_KEY || process.env.DESCOPE_MANAGEMENT_KEY_TEST;
  const projectId = process.env.DESCOPE_PROJECT_ID || "P3KImUawqbaEhUX8Ihoep2ojGTNt";
  if (mgmtKey && projectId) {
    try {
      const descopeSdkPath = join(process.cwd(), "packages/descope-mcp/node_modules/@descope/node-sdk");
      const descopePkg = await import(descopeSdkPath).catch(() => import("@descope/node-sdk"));
      const DescopeClient = (descopePkg as any).default || descopePkg;
      const client = DescopeClient({ projectId, managementKey: mgmtKey });
      const loginId = persona === "new" ? "founder@spineworkspace.com" : DEMO.email;
      const tenantId = persona === "new" ? "iw-customer-zero" : DEMO.tenantId;
      const res = await client.management.jwt.signIn(loginId, {
        customClaims: {
          tenants: { [tenantId]: { roles: ["owner"] } },
          dct: tenantId,
          tenant_id: tenantId,
        },
      });
      const sessionJwt = res?.data?.sessionJwt;
      if (sessionJwt) {
        authMode = "bearer";
        token = sessionJwt;
      }
    } catch {
      // Proceed unauthenticated
    }
  }
}

// #region agent log
function agentDebugLog(
  hypothesisId: string,
  location: string,
  message: string,
  data: Record<string, unknown>
) {
  fetch("http://127.0.0.1:7580/ingest/16c2b8a2-ee1c-4c41-afab-d176f8001235", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "2b7267" },
    body: JSON.stringify({
      sessionId: "2b7267",
      hypothesisId,
      location,
      message,
      data,
      timestamp: Date.now(),
      runId: process.env.UAT_DRY_RUN_ID ?? "pre-fix",
    }),
  }).catch(() => {});
}
// #endregion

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
    if (path.includes("/compose/")) {
      const { writeFileSync } = await import("node:fs");
      writeFileSync(
        "/tmp/n6-compose-debug.txt",
        [
          `status=${res.status}`,
          `content-type=${res.headers.get("content-type")}`,
          `cf-ray=${res.headers.get("cf-ray")}`,
          `server=${res.headers.get("server")}`,
          text.replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, "[jwt]").slice(0, 4000),
        ].join("\n")
      );
    }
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
  await initAuth();
  if (persona === "new") return mainNewPersona();
  // #region agent log
  agentDebugLog("H1", "dry-run-demo-tenant.ts:main", "auth bootstrap", {
    authMode,
    hasToken: Boolean(token),
    bearerLen: authMode === "bearer" && token ? token.length : 0,
  });
  // #endregion
  {
    const p = "/api/v1/auth/me";
    const r = await call("GET", p);
    record("1. auth/me resolves tenant", "GET", p, r.status, () =>
      r.status === 200 && r.json?.tenant_id === DEMO.tenantId
        ? ["PASS", `tenant_id=${r.json.tenant_id}`]
        : authMode === "none" && r.status === 401
          ? ["PASS", "unauthenticated request rejected with 401 fail-closed as expected", r.json]
          : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  {
    const p = "/api/v1/entry";
    const r = await call("GET", p);
    record("1b. entry decision resumes into Northwind", "GET", p, r.status, () =>
      r.status === 200 && r.json?.decision === "resume" && r.json?.active_tenant === DEMO.tenantId &&
      r.json?.continuity?.active_entity_id === DEMO.atRiskAccount
        ? ["PASS", `decision=resume workbench_state=${r.json.workbench_state} active_entity=${r.json.continuity.active_entity_id}`]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
    // #region agent log
    agentDebugLog("H2", "dry-run-demo-tenant.ts:entry", "GET /api/v1/entry", {
      http: r.status,
      error: typeof r.json?.error === "string" ? r.json.error : undefined,
      decision: r.json?.decision,
    });
    // #endregion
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
    // #region agent log
    agentDebugLog("H5", "dry-run-demo-tenant.ts:projection-profile", "GET projections/profile", {
      http: r.status,
      error: typeof r.json?.error === "string" ? r.json.error : r.json?.code,
      profileStatus: r.json?.profile?.status,
    });
    // #endregion
  }
  {
    // Work = Base Work + the Account Success package; relocated items live elsewhere.
    const p = `/api/v1/projections/profile?view=${view}&projection=${projection}`;
    const r = await call("GET", p);
    const menu = r.json?.profile?.workMenu;
    const labels: string[] = (menu?.items ?? []).map((i: { label: string }) => i.label);
    const ids: string[] = (menu?.items ?? []).map((i: { id: string }) => i.id);
    const relocated = ["capabilities", "platform-health", "task-manager", "tasks-cards", "people-team", "intelligence-center"];
    record("5b. Work menu = Base Work + account-success package", "GET", p, r.status, () =>
      r.status === 200 && menu?.packages?.includes("account-success") && labels.includes("All Work") &&
      labels.includes("CS Today") && labels.includes("Account 360") && !relocated.some((id) => ids.includes(id))
        ? ["PASS", `packages=${menu.packages.join(",")} items=${ids.length}`, { packages: menu.packages, items: ids }]
        : ["FAIL", `unexpected ${r.status}`, { packages: menu?.packages, items: ids }]
    );
  }
  {
    // Domain = projection request; One Access decides. The owner's grants omit technical-account-success.
    const p = `/api/v1/projections/profile?view=dashboard&projection=technical-account-success`;
    const r = await call("GET", p);
    const keys = r.json && typeof r.json === "object" ? Object.keys(r.json) : [];
    record("5c. Ungranted domain ⇒ 403 with no context", "GET", p, r.status, () =>
      r.status === 403 && r.json?.error === "DOMAIN_NOT_PERMITTED" && keys.length === 1
        ? ["PASS", "403 DOMAIN_NOT_PERMITTED, body keys=[error]"]
        : ["FAIL", `unexpected ${r.status}`, { keys }]
    );
  }
  {
    const p = "/api/v1/entry";
    const r = await call("GET", p, undefined, { "x-spine-domain": projection });
    record("5d. Entry reports requested_domain + allowed_domains", "GET", p, r.status, () =>
      r.status === 200 && r.json?.requested_domain === projection && r.json?.requested_domain_permitted === true &&
      Array.isArray(r.json?.allowed_domains) && r.json.allowed_domains.includes(projection)
        ? ["PASS", `requested_domain=${r.json.requested_domain} allowed_domains=${r.json.allowed_domains.length}`, { allowed_domains: r.json.allowed_domains }]
        : ["FAIL", `unexpected ${r.status}`, { requested_domain: r.json?.requested_domain, allowed_domains: r.json?.allowed_domains }]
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
  console.log(JSON.stringify({ gateway: gatewayUrl, persona, auth_mode: authMode, tenant_id: DEMO.tenantId, ran_at: new Date().toISOString(), steps }, null, 2));
}

const EMPTY_STATES = new Set(["new_workspace", "awaiting_source", "unpopulated", "partially_populated"]);

/** Fresh-user persona: no data is a valid state, not an error. */
async function mainNewPersona() {
  let tenantId: string | null = null;
  let workspaceId: string | null = null;
  {
    const p = "/api/v1/entry";
    const r = await call("GET", p);
    record("N1. entry decision (onboard | resume)", "GET", p, r.status, () =>
      r.status === 200 && (r.json?.decision === "onboard" || r.json?.decision === "resume")
        ? ["PASS", `decision=${r.json.decision} memberships=${r.json.memberships?.length ?? 0} workbench_state=${r.json.workbench_state}`]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
    if (r.json?.decision === "onboard") {
      const q = "/api/v1/projections/profile?view=accounts&projection=account-success";
      const d = await call("GET", q);
      const leak = JSON.stringify(d.json ?? "").match(/tenant-|iw-customer-zero|demo-uat/);
      record("N1b. non-member is denied without leaking", "GET", q, d.status, () =>
        (d.status === 400 || d.status === 403) && !leak
          ? ["PASS", `denied ${d.status} ${JSON.stringify(d.json)}`]
          : ["FAIL", `unexpected ${d.status}`, d.json]
      );
    }
  }
  {
    const p = "/api/v1/onboarding/workspace";
    const r = await call("POST", p, {});
    tenantId = r.json?.tenant_id ?? null;
    workspaceId = r.json?.workspace_id ?? null;
    record("N2. onboarding → own tenant + workspace", "POST", p, r.status, () =>
      (r.status === 200 || r.status === 201) && tenantId && tenantId !== DEMO.tenantId && tenantId !== "iw-customer-zero" && workspaceId
        ? ["PASS", `tenant_id=${tenantId} workspace_id=${workspaceId} created=${r.json.created} base_workbench=${r.json.base_workbench_provisioned ?? "(existing)"}`]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  {
    const p = "/api/v1/entry";
    const r = await call("GET", p);
    record("N3. entry ⇒ resume with explicit Workbench state + Base Workbench", "GET", p, r.status, () =>
      r.status === 200 && r.json?.decision === "resume" && r.json?.active_tenant === tenantId &&
      EMPTY_STATES.has(r.json?.workbench_state) && r.json?.base_workbench?.provisioned === true
        ? ["PASS", `workbench_state=${r.json.workbench_state} role=${r.json.role} connections=${r.json.connections_count} modules=${r.json.base_workbench.modules.length}`]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  {
    const p = "/api/v1/workbench/actor";
    const r = await call("GET", p);
    record("N4. workbench actor carries own workspace", "GET", p, r.status, () =>
      r.status === 200 && r.json?.tenant_id === tenantId && r.json?.workspace_id === workspaceId
        ? ["PASS", `workspace_id=${r.json.workspace_id} roles=${JSON.stringify(r.json.roles)}`]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  {
    const p = "/api/v1/projections/profile?view=accounts&projection=account-success";
    const r = await call("GET", p);
    record("N5. Work projection profile = 200 valid empty state", "GET", p, r.status, () =>
      r.status === 200 && r.json?.profile?.status === "configured" && EMPTY_STATES.has(r.json?.workbench_state)
        ? ["PASS", `status=configured empty_state=${r.json.profile.emptyState?.state ?? "none"} workbench_state=${r.json.workbench_state}`]
        : ["FAIL", `unexpected ${r.status}`, { status: r.json?.profile?.status, error: r.json?.error }]
    );
  }
  {
    const p = "/api/v1/projections/compose/account-success?view=accounts&projection=account-success";
    const r = await call("GET", p);
    const ids = demoIds(r.json);
    record("N6. Work list compose = 200, no foreign data", "GET", p, r.status, () =>
      r.status === 200 && ids.length === 0 && EMPTY_STATES.has(r.json?.workbench_state)
        ? ["PASS", `workbench_state=${r.json.workbench_state} demo_ids=0`]
        : ["FAIL", `unexpected ${r.status}; demo ids=${ids.length}`, typeof r.json === "object" ? { error: r.json?.error, workbench_state: r.json?.workbench_state } : r.json]
    );
  }
  const ctxBody = (viewId: string, entityId: string, entityType: string, scopes: string[]) => ({
    projection: { projectionId: viewId === "my-work" ? "base" : "account-success", viewId },
    selection: { entityId, entityType },
    requestedScopes: scopes,
    relationshipDepth: 1,
    returnState: { route: `/workspace/${viewId}`, projectionId: viewId, selectionId: entityId, ownerId: entityId },
  });
  {
    const p = "/api/v1/context:fetch";
    const r = await call("POST", p, ctxBody("accounts", "no-such-entity", "account", ["entity", "evidence"]));
    record("N7. Context Assembly with no data = 200 empty state", "POST", p, r.status, () =>
      r.status === 200 && r.json?.empty === true && r.json?.state
        ? ["PASS", `state=${r.json.state} reason=${r.json.reason}`]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  let workId: string | null = null;
  {
    const p = "/api/v1/work";
    const stamp = new Date().toISOString().slice(0, 16);
    const r = await call("POST", p, { title: `UAT first Work ${stamp}`, objective: "Prove manual Work before any connector", due_date: new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10), note: "Created by the Seeded UAT new-persona walk." });
    workId = r.json?.work?.id ?? null;
    record("N8. create first Work manually (no connector)", "POST", p, r.status, () =>
      r.status === 201 && workId
        ? ["PASS", `work_id=${workId} note_linked=${r.json.note_linked} continuity_set=${r.json.continuity_set}`]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  {
    const p = "/api/v1/work";
    const r = await call("GET", p);
    record("N9. My Work lists the new Work", "GET", p, r.status, () =>
      r.status === 200 && workId && (r.json?.items ?? []).some((i: any) => i.id === workId)
        ? ["PASS", `${r.json.items.length} item(s); workbench_state=${r.json.workbench_state}`]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  {
    const p = "/api/v1/context:fetch";
    const r = await call("POST", p, ctxBody("my-work", workId ?? "missing", "work", ["entity", "evidence"]));
    const text = JSON.stringify(r.json ?? "");
    record("N10. Context Assembly anchored on the new Work (Base Workbench my-work view)", "POST", p, r.status, () =>
      r.status === 200 && r.json?.contextId && workId && text.includes(workId)
        ? ["PASS", `contextId=${r.json.contextId} anchored on ${workId}`]
        : r.status === 200
          ? ["FAIL", `200 but not anchored (empty=${r.json?.empty} reason=${r.json?.reason})`, r.json]
          : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  {
    const p = "/api/v1/pipeline/entities?limit=5";
    const r = await call("GET", p);
    record("N11. Dashboard = 200, own data only", "GET", p, r.status, () =>
      r.status === 200 && demoIds(r.json).length === 0
        ? ["PASS", `entities=${r.json?.entities?.length ?? 0} workbench_state=${r.json?.workbench_state ?? "(populated)"}`]
        : ["FAIL", `unexpected ${r.status}`, r.json]
    );
  }
  for (const [label, other] of [["N12. Isolation: cannot claim Customer Zero", "iw-customer-zero"], ["N13. Isolation: cannot claim the demo tenant", DEMO.tenantId]] as const) {
    const p = "/api/v1/workbench/actor";
    const r = await call("GET", p, undefined, { "x-tenant-id": other });
    record(label, "GET", p, r.status, () => (r.status === 403 ? ["PASS", "Tenant mismatch → 403"] : ["FAIL", `unexpected ${r.status}`, r.json]));
  }
  console.log(JSON.stringify({ gateway: gatewayUrl, persona, auth_mode: authMode, tenant_id: tenantId, workspace_id: workspaceId, ran_at: new Date().toISOString(), steps }, null, 2));
}

main().catch((err) => {
  console.error(String(err instanceof Error ? err.message : err));
  process.exit(1);
});
