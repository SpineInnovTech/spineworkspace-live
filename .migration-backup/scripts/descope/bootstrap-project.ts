#!/usr/bin/env -S npx tsx
/**
 * Idempotent Descope project bootstrap for SpineWorkspace (Management API only).
 *
 *   DESCOPE_PROJECT_ID=P3KIm… DESCOPE_MANAGEMENT_KEY=… \
 *     npx tsx scripts/descope/bootstrap-project.ts                 # dry run (default): read + plan
 *   … --apply --confirm-project P3KIm… --keys-out /secure/host-keys.json [options]
 *
 * Options
 *   --apply                       perform writes (default is --dry-run)
 *   --confirm-project <id>        must equal DESCOPE_PROJECT_ID when --apply
 *   --keys-out <path>             REQUIRED to mint access keys; cleartext keys are written ONLY here (mode 600)
 *   --host-tenant <id>            Descope tenant host keys bind to (required; never defaults to Customer Zero)
 *   --key-ttl-days <n>            access-key expiry (default 365; 0 = never)
 *   --test-users <a,b,…>          create Descope TEST users (verified email) if missing
 *   --enable-otp                  enable email OTP (needed for test-user OTP sessions; flow UX unchanged)
 *   --trusted-domains <a,b,…>     set project approved domains (comma list)
 *   --verify                      read back everything after apply; e2e: test-user OTP session + host key exchange
 *   --e2e-user <loginId>          test user used for the e2e session check (default: first --test-users)
 *
 * Never prints secrets: access-key cleartext → --keys-out only; session JWTs are decoded in memory and
 * only claim NAMES / non-secret values are reported. Requirements are derived from code — see
 * docs/operations/descope-project-p3kim-setup.md.
 */
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

// ── Requirements derived from code ─────────────────────────────────────────
/** Roles the gateway / MCP code checks (services/gateway/src: roleGated lists, RBAC, host identity class). */
export const REQUIRED_ROLES: Array<{ name: string; description: string }> = [
  { name: "owner", description: "Tenant owner (gateway RBAC / roleGated)" },
  { name: "admin", description: "Tenant admin (gateway RBAC / roleGated)" },
  { name: "manager", description: "Manager (projection-facade-wiring roleGated)" },
  { name: "member", description: "Member (gateway RBAC / roleGated)" },
  { name: "viewer", description: "Read-only viewer (projection-facade-wiring)" },
  { name: "operator", description: "Operator (gateway host/operator capability gates)" },
  { name: "host", description: "Host identity class for iw-host-<adapter> access keys (canon 26)" },
];

/** Host adapters authenticated by Descope access keys (config/hosts/host-adapters.json, auth=descope-accesskey…). */
export function hostAdapters(repoRoot: string): Array<{ id: string; secretName: string }> {
  const file = resolve(repoRoot, "config/hosts/host-adapters.json");
  const data = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  const list = (data.hosts || data.adapters || []) as Array<{ id?: string; auth?: string }>;
  return list
    .filter((h) => typeof h.auth === "string" && h.auth.startsWith("descope-accesskey") && h.id)
    .map((h) => ({ id: h.id as string, secretName: `DESCOPE_HOST_KEY_${(h.id as string).toUpperCase().replace(/-/g, "_")}` }));
}

// ── CLI ────────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const flag = (n: string) => argv.includes(`--${n}`);
const opt = (n: string) => {
  const i = argv.indexOf(`--${n}`);
  if (i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--")) return argv[i + 1];
  const eq = argv.find((a) => a.startsWith(`--${n}=`));
  return eq ? eq.slice(n.length + 3) : undefined;
};

function trimSecret(value: string): string {
  return value.trim().replace(/^['"]+|['"]+$/g, "");
}
const PROJECT = trimSecret(process.env.DESCOPE_PROJECT_ID || "");
const KEY = trimSecret(process.env.DESCOPE_MANAGEMENT_KEY || "");
const BASE = (process.env.DESCOPE_BASE_URL || "https://api.descope.com").replace(/\/+$/, "");
const APPLY = flag("apply") && !flag("dry-run");

type Json = Record<string, any>;
const report: Json = { project: PROJECT, mode: APPLY ? "apply" : "dry-run", steps: [] as Json[] };
const step = (item: string, status: string, detail: Json = {}) => report.steps.push({ item, status, ...detail });

async function api(method: string, path: string, body?: unknown, auth: "mgmt" | "project" | { accessKey: string } = "mgmt") {
  const authz =
    auth === "mgmt" ? `Bearer ${PROJECT}:${KEY}` : auth === "project" ? `Bearer ${PROJECT}` : `Bearer ${PROJECT}:${auth.accessKey}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { Authorization: authz, ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json: Json = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text.slice(0, 200) };
  }
  return { status: res.status, json };
}
const errOf = (r: { status: number; json: Json }) => `${r.status} ${r.json.errorCode || ""} ${r.json.errorDescription || ""}`.trim();

function decodeClaims(jwt: string): Json {
  const p = jwt.split(".")[1] || "";
  return JSON.parse(Buffer.from(p.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
}
/** Claim summary safe to print: names + non-secret identity values. */
function claimSummary(c: Json): Json {
  return {
    claim_names: Object.keys(c).sort(),
    iss: c.iss,
    sub_prefix: typeof c.sub === "string" ? c.sub.slice(0, 6) + "…" : undefined,
    email: c.email,
    name: c.name,
    roles: c.roles,
    tenants: c.tenants ? Object.keys(c.tenants) : undefined,
    dct: c.dct,
    host_adapter: c.host_adapter,
    exp_in_s: c.exp ? c.exp - Math.floor(Date.now() / 1000) : undefined,
  };
}

function writeKeysOut(path: string, entries: Json) {
  const existing: Json = existsSync(path) ? JSON.parse(readFileSync(path, "utf8") || "{}") : {};
  writeFileSync(path, JSON.stringify({ ...existing, ...entries }, null, 2) + "\n", { mode: 0o600 });
  chmodSync(path, 0o600);
}

// ── Steps ──────────────────────────────────────────────────────────────────
async function ensureRoles() {
  const all = await api("GET", "/v1/mgmt/role/all");
  if (all.status !== 200) return step("roles", "error", { error: errOf(all) });
  const have = new Set((all.json.roles || []).filter((r: Json) => !r.tenantId).map((r: Json) => r.name));
  for (const r of REQUIRED_ROLES) {
    if (have.has(r.name)) {
      step(`role:${r.name}`, "exists");
      continue;
    }
    if (!APPLY) {
      step(`role:${r.name}`, "would-create");
      continue;
    }
    const c = await api("POST", "/v1/mgmt/role/create", { name: r.name, description: r.description, permissionNames: [] });
    step(`role:${r.name}`, c.status === 200 ? "created" : "error", c.status === 200 ? {} : { error: errOf(c) });
  }
}

async function ensureTenant(tenantId: string) {
  const t = await api("GET", `/v1/mgmt/tenant?id=${encodeURIComponent(tenantId)}`);
  if (t.status === 200 && t.json.id) return step(`tenant:${tenantId}`, "exists");
  if (!APPLY) return step(`tenant:${tenantId}`, "would-create");
  const c = await api("POST", "/v1/mgmt/tenant/create", { id: tenantId, name: tenantId, selfProvisioningDomains: [] });
  step(`tenant:${tenantId}`, c.status === 200 ? "created" : "error", c.status === 200 ? {} : { error: errOf(c) });
}

async function ensureHostKeys(repoRoot: string, tenantId: string, keysOut?: string) {
  const hosts = hostAdapters(repoRoot);
  const search = await api("POST", "/v1/mgmt/accesskey/search", { tenantIds: [] });
  if (search.status !== 200) return step("access-keys", "error", { error: errOf(search) });
  const existing = (search.json.keys || []) as Json[];
  const ttlDays = Number(opt("key-ttl-days") ?? 365);
  const expireTime = ttlDays > 0 ? Math.floor(Date.now() / 1000) + ttlDays * 86400 : 0;
  const minted: Json = {};
  for (const h of hosts) {
    const name = `iw-host-${h.id}`;
    const match = existing.find(
      (k) => k.name === name && k.status === "active" && k.customClaims?.host_adapter === h.id
    );
    if (match) {
      const bound = (match.keyTenants || []).some(
        (kt: Json) => kt.tenantId === tenantId && (kt.roleNames || []).includes("host")
      );
      if (bound) {
        step(`access-key:${name}`, "exists", { key_id: match.id, secret_name: h.secretName });
      } else if (!APPLY) {
        step(`access-key:${name}`, "would-repair-tenant-role", { key_id: match.id });
      } else {
        const u = await api("POST", "/v1/mgmt/accesskey/update", {
          id: match.id,
          name,
          keyTenants: [{ tenantId, roleNames: ["host"] }],
        });
        step(`access-key:${name}`, u.status === 200 ? "repaired-tenant-role" : "error",
          u.status === 200 ? { key_id: match.id } : { key_id: match.id, error: errOf(u) });
      }
      continue;
    }
    if (!APPLY) {
      step(`access-key:${name}`, "would-create", { secret_name: h.secretName });
      continue;
    }
    if (!keysOut) {
      step(`access-key:${name}`, "skipped", { reason: "--keys-out not given (cleartext must go to a file)" });
      continue;
    }
    const c = await api("POST", "/v1/mgmt/accesskey/create", {
      name,
      description: `SpineWorkspace host adapter ${h.id} (bootstrap-project.ts)`,
      expireTime,
      roleNames: [],
      keyTenants: [{ tenantId, roleNames: ["host"] }],
      customClaims: { host_adapter: h.id },
    });
    if (c.status !== 200 || !c.json.cleartext) {
      step(`access-key:${name}`, "error", { error: errOf(c) });
      continue;
    }
    minted[h.secretName] = { key_id: c.json.key?.id, name, host_adapter: h.id, tenant: tenantId, cleartext: c.json.cleartext };
    step(`access-key:${name}`, "created", { key_id: c.json.key?.id, secret_name: h.secretName });
  }
  if (keysOut && Object.keys(minted).length) {
    writeKeysOut(resolve(keysOut), { project: PROJECT, ...minted });
    report.keys_out = resolve(keysOut);
  }
}

async function ensureTestUsers(loginIds: string[]) {
  for (const loginId of loginIds) {
    const u = await api("GET", `/v1/mgmt/user?loginId=${encodeURIComponent(loginId)}`);
    if (u.status === 200 && u.json.user) {
      step(`test-user:${loginId}`, "exists", { user_id: u.json.user.userId, test: u.json.user.test });
      continue;
    }
    if (!APPLY) {
      step(`test-user:${loginId}`, "would-create");
      continue;
    }
    const c = await api("POST", "/v1/mgmt/user/create/test", {
      loginId,
      email: loginId,
      verifiedEmail: true,
      name: loginId.split("@")[0],
    });
    step(`test-user:${loginId}`, c.status === 200 ? "created" : "error",
      c.status === 200 ? { user_id: c.json.user?.userId, test: c.json.user?.test } : { error: errOf(c) });
  }
}

async function ensureOtp() {
  const s = await api("GET", "/v1/mgmt/otp/settings");
  if (s.status !== 200) return step("otp:email", "error", { error: errOf(s) });
  if (s.json.enabled) return step("otp:email", "exists");
  if (!APPLY) return step("otp:email", "would-enable");
  const u = await api("POST", "/v1/mgmt/otp/settings", { ...s.json, enabled: true });
  step("otp:email", u.status === 200 ? "enabled" : "error", u.status === 200 ? {} : { error: errOf(u) });
}

async function ensureTrustedDomains(domains: string) {
  const s = await api("GET", "/v1/mgmt/project/settings");
  if (s.status !== 200) return step("trusted-domains", "error", { error: errOf(s) });
  const want = domains.split(",").map((d) => d.trim()).filter(Boolean).join(",");
  if ((s.json.trustedDomains || "") === want) return step("trusted-domains", "exists", { value: want });
  if (!APPLY) return step("trusted-domains", "would-set", { from: s.json.trustedDomains, to: want });
  const u = await api("POST", "/v1/mgmt/project/settings", { ...s.json, trustedDomains: want });
  step("trusted-domains", u.status === 200 ? "set" : "error", u.status === 200 ? { value: want } : { error: errOf(u) });
}

async function verify(repoRoot: string, tenantId: string, keysOut?: string, e2eUser?: string) {
  const v: Json = {};
  const roles = await api("GET", "/v1/mgmt/role/all");
  const names = new Set((roles.json.roles || []).map((r: Json) => r.name));
  v.roles = Object.fromEntries(REQUIRED_ROLES.map((r) => [r.name, names.has(r.name)]));
  const t = await api("GET", `/v1/mgmt/tenant?id=${encodeURIComponent(tenantId)}`);
  v.tenant = { id: tenantId, present: t.status === 200 && !!t.json.id };
  const keys = ((await api("POST", "/v1/mgmt/accesskey/search", { tenantIds: [] })).json.keys || []) as Json[];
  v.access_keys = hostAdapters(repoRoot).map((h) => {
    const k = keys.find((x) => x.name === `iw-host-${h.id}` && x.status === "active");
    return { host: h.id, key_id: k?.id, host_adapter_claim: k?.customClaims?.host_adapter, tenants: (k?.keyTenants || []).map((kt: Json) => `${kt.tenantId}:${(kt.roleNames || []).join("|")}`) };
  });
  const otp = await api("GET", "/v1/mgmt/otp/settings");
  v.otp_email_enabled = !!otp.json.enabled;
  const settings = await api("GET", "/v1/mgmt/project/settings");
  v.trusted_domains = settings.json.trustedDomains;
  const jwks = await fetch(`${BASE}/${PROJECT}/.well-known/jwks.json`);
  v.jwks = { status: jwks.status, keys: jwks.ok ? ((await jwks.json()) as Json).keys?.map((k: Json) => k.kid) : [] };

  // e2e 1: test-user session via generated OTP → session claims
  if (e2eUser) {
    const g = await api("POST", "/v1/mgmt/tests/generate/otp", { loginId: e2eUser, deliveryMethod: "email" });
    if (g.status !== 200 || !g.json.code) v.e2e_user_session = { ok: false, step: "generate", error: errOf(g) };
    else {
      const ver = await api("POST", "/v1/auth/otp/verify/email", { loginId: e2eUser, code: g.json.code }, "project");
      v.e2e_user_session = ver.status === 200 && ver.json.sessionJwt
        ? { ok: true, claims: claimSummary(decodeClaims(ver.json.sessionJwt)) }
        : { ok: false, step: "verify", error: errOf(ver) };
    }
  }
  // e2e 2: exchange one host access key → claims (key read from --keys-out, never printed)
  if (keysOut && existsSync(keysOut)) {
    const store = JSON.parse(readFileSync(keysOut, "utf8")) as Json;
    const first = Object.entries(store).find(([k, val]) => k.startsWith("DESCOPE_HOST_KEY_") && (val as Json).cleartext);
    if (first) {
      const ex = await api("POST", "/v1/auth/accesskey/exchange", {}, { accessKey: (first[1] as Json).cleartext });
      v.e2e_host_key_exchange = ex.status === 200 && ex.json.sessionJwt
        ? { ok: true, secret_name: first[0], claims: claimSummary(decodeClaims(ex.json.sessionJwt)) }
        : { ok: false, secret_name: first[0], error: errOf(ex) };
    }
  }
  report.verify = v;
}

async function main() {
  if (!PROJECT || !KEY) throw new Error("DESCOPE_PROJECT_ID and DESCOPE_MANAGEMENT_KEY must be set (env)");
  if (APPLY && opt("confirm-project") !== PROJECT) throw new Error("--apply requires --confirm-project <DESCOPE_PROJECT_ID>");
  const repoRoot = resolve(opt("repo-root") || process.cwd());
  const tenant = opt("host-tenant");
  if (!tenant) {
    throw new Error("--host-tenant is required (a real tenant id). Customer Zero is not a default.");
  }
  const keysOut = opt("keys-out");
  const users = (opt("test-users") || "").split(",").map((s) => s.trim()).filter(Boolean);

  const probe = await api("GET", "/v1/mgmt/project");
  if (probe.status !== 200) throw new Error(`management key not valid for ${PROJECT}: ${errOf(probe)}`);
  report.project_name = probe.json.name;

  await ensureRoles();
  await ensureTenant(tenant);
  await ensureHostKeys(repoRoot, tenant, keysOut);
  if (users.length) await ensureTestUsers(users);
  if (flag("enable-otp")) await ensureOtp();
  const td = opt("trusted-domains");
  if (td) await ensureTrustedDomains(td);
  if (flag("verify")) await verify(repoRoot, tenant, keysOut, opt("e2e-user") || users[0]);
  console.log(JSON.stringify(report, null, 2));
}

main().catch((e) => {
  console.error(String(e?.message || e));
  process.exit(1);
});
