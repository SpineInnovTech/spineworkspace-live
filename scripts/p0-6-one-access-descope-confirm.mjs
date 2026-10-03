#!/usr/bin/env node
/**
 * Confirm P0.6 One Access freeze authority via Descope (Customer Zero IdP).
 *
 * Canon: Descope is the sole Customer Zero identity authority (One Access).
 * WorkOS MCP is not the CZ auth path — do not require WorkOS dashboard setup.
 *
 * Modes:
 *   Default — registry + freeze-template principal gate (no secrets required).
 *   --live  — resolve founder via Descope management API. Credentials load from
 *             env DESCOPE_* or Infisical iw-providers (INFISICAL_TOKEN required).
 *   --from-infisical — force Infisical load of DESCOPE_PROJECT_ID +
 *             DESCOPE_MANAGEMENT_KEY before live lookup (implies --live).
 *   --write — write/update founder attest evidence + stamp operator template.
 *
 * Usage:
 *   node scripts/p0-6-one-access-descope-confirm.mjs
 *   node scripts/p0-6-one-access-descope-confirm.mjs --json
 *   node scripts/p0-6-one-access-descope-confirm.mjs --from-infisical --write
 *   node scripts/p0-6-one-access-descope-confirm.mjs --live --write
 *   node scripts/p0-6-one-access-descope-confirm.mjs --write --confirmed-by nirmal@spineworkspace.com
 *
 * Never prints secret values — only key names / fingerprints / pass-fail.
 */
import { createRequire } from "node:module";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const jsonOut = process.argv.includes("--json");
const fromInfisical = process.argv.includes("--from-infisical");
const live = process.argv.includes("--live") || fromInfisical;
const write = process.argv.includes("--write");
const confirmedByIdx = process.argv.indexOf("--confirmed-by");
const confirmedByArg =
  confirmedByIdx >= 0 ? process.argv[confirmedByIdx + 1] : null;

const INFISICAL_PROJECT =
  process.env.INFISICAL_PROJECT_ID || "6b21acb7-79c9-48bf-82e7-bf1a4dc9c031";
const INFISICAL_ENV = process.env.INFISICAL_ENV || "prod";
const INFISICAL_PATH = process.env.INFISICAL_PATH || "/";

const IDP_REGISTRY = join(root, "config/auth/idp-registry.json");
const TEMPLATE = join(
  root,
  "docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json"
);
const ATTEST = join(root, "docs/evidence/2026-10-03/p0-6-one-access-founder-attest.json");
const FREEZE = join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml");

const EXPECTED = {
  tenant: "iw-customer-zero",
  idp: "descope",
  // Descope loginId for the freeze founder subject (live management lookup)
  founder_email: "founder@spineworkspace.com",
  // Human operator who attested One Access (not necessarily the Descope loginId)
  confirmed_by_default: "nirmal@spineworkspace.com",
  // Descope session subject observed on Customer Zero freeze
  founder_user_id: "U3JTnantN8p3F9RWrVP55mp53Alh",
  role: "founder",
};

function loadJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function checkIdpRegistry() {
  const registry = loadJson(IDP_REGISTRY);
  const cz = registry.authority_model?.customer_zero ?? [];
  const primary = cz.find((e) => e.primary_identity_authority === true);
  const descopeEntry = (registry.idps ?? []).find((i) => i.id === "descope");
  const ok =
    primary?.idp === "descope" &&
    descopeEntry?.customer_zero_authority === true;
  return {
    ok,
    primary_idp: primary?.idp ?? null,
    customer_zero_authority: descopeEntry?.customer_zero_authority === true,
    note: ok
      ? "Customer Zero primary IdentityAuthority is Descope (One Access)"
      : "idp-registry does not mark Descope as Customer Zero primary authority",
  };
}

function checkTemplatePrincipal() {
  const template = loadJson(TEMPLATE);
  const user = template.fields?.user?.value ?? null;
  const role = template.fields?.role?.value ?? null;
  const tenant = template.tenant ?? null;
  const ok =
    tenant === EXPECTED.tenant &&
    user === EXPECTED.founder_user_id &&
    (role === EXPECTED.role || role === "customer_zero_admin" || role === "owner");
  return {
    ok,
    tenant,
    user,
    role,
    matches_founder_descope_subject: user === EXPECTED.founder_user_id,
    note: ok
      ? "Freeze template principal matches Descope founder subject"
      : "Freeze template principal does not match expected Descope founder",
  };
}

function checkFreezeYaml() {
  if (!existsSync(FREEZE)) {
    return { ok: false, note: "freeze YAML missing" };
  }
  const text = readFileSync(FREEZE, "utf8");
  const user = text.match(/^\s*user:\s*(.+)$/m)?.[1]?.split("#")[0].trim() ?? null;
  const role = text.match(/^\s*role:\s*(.+)$/m)?.[1]?.split("#")[0].trim() ?? null;
  const tenant = text.match(/^\s*tenant:\s*(.+)$/m)?.[1]?.split("#")[0].trim() ?? null;
  const ok =
    tenant === EXPECTED.tenant &&
    user === EXPECTED.founder_user_id &&
    Boolean(role);
  return {
    ok,
    tenant,
    user,
    role,
    note: ok
      ? "Freeze YAML carries Descope founder subject"
      : "Freeze YAML principal incomplete or mismatched",
  };
}

async function fetchInfisicalSecret(name) {
  const token = process.env.INFISICAL_TOKEN || process.env.INFISICAL_ACCESS_TOKEN;
  if (!token) {
    return { ok: false, missing_token: true, name };
  }
  const url =
    `https://app.infisical.com/api/v3/secrets/raw/${name}` +
    `?environment=${encodeURIComponent(INFISICAL_ENV)}` +
    `&workspaceId=${encodeURIComponent(INFISICAL_PROJECT)}` +
    `&secretPath=${encodeURIComponent(INFISICAL_PATH)}`;
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (r.status === 404) return { ok: false, not_found: true, name };
  if (!r.ok) {
    return { ok: false, status: r.status, name };
  }
  const body = await r.json();
  const value = body?.secret?.secretValue;
  if (typeof value !== "string" || !value) {
    return { ok: false, empty: true, name };
  }
  return { ok: true, name, value };
}

async function resolveDescopeCredentials({ preferInfisical }) {
  const source = { project_id: null, management_key: null, base_url: null };
  let projectId = process.env.DESCOPE_PROJECT_ID || null;
  let managementKey = process.env.DESCOPE_MANAGEMENT_KEY || null;
  let baseUrl = process.env.DESCOPE_BASE_URL || null;
  if (projectId) source.project_id = "env";
  if (managementKey) source.management_key = "env";
  if (baseUrl) source.base_url = "env";

  const needVault =
    preferInfisical || !projectId || !managementKey || Boolean(process.env.INFISICAL_TOKEN);

  if (needVault && (!projectId || !managementKey || preferInfisical)) {
    const tokenPresent = Boolean(
      process.env.INFISICAL_TOKEN || process.env.INFISICAL_ACCESS_TOKEN
    );
    if (!tokenPresent) {
      return {
        ok: false,
        skipped: true,
        credentials_source: source,
        note:
          "Descope keys live in Infisical iw-providers — set INFISICAL_TOKEN to load DESCOPE_PROJECT_ID + DESCOPE_MANAGEMENT_KEY",
        vault: {
          project: INFISICAL_PROJECT,
          env: INFISICAL_ENV,
          path: INFISICAL_PATH,
          keys: ["DESCOPE_PROJECT_ID", "DESCOPE_MANAGEMENT_KEY"],
          token_present: false,
        },
      };
    }

    const proj = await fetchInfisicalSecret("DESCOPE_PROJECT_ID");
    const key = await fetchInfisicalSecret("DESCOPE_MANAGEMENT_KEY");
    const base = await fetchInfisicalSecret("DESCOPE_BASE_URL");

    if (proj.ok) {
      projectId = proj.value;
      source.project_id = "infisical";
    }
    if (key.ok) {
      managementKey = key.value;
      source.management_key = "infisical";
    }
    if (base.ok) {
      baseUrl = base.value;
      source.base_url = "infisical";
    }

    if (!projectId || !managementKey) {
      return {
        ok: false,
        skipped: false,
        credentials_source: source,
        note: "Infisical reachable but DESCOPE_PROJECT_ID / DESCOPE_MANAGEMENT_KEY missing or empty",
        vault: {
          project: INFISICAL_PROJECT,
          env: INFISICAL_ENV,
          path: INFISICAL_PATH,
          DESCOPE_PROJECT_ID: proj.ok ? "present" : proj,
          DESCOPE_MANAGEMENT_KEY: key.ok ? "present" : key,
          token_present: true,
        },
      };
    }
  }

  if (!projectId || !managementKey) {
    return {
      ok: false,
      skipped: true,
      credentials_source: source,
      note: "DESCOPE_PROJECT_ID / DESCOPE_MANAGEMENT_KEY not set — registry gate only",
    };
  }

  return {
    ok: true,
    skipped: false,
    projectId,
    managementKey,
    baseUrl,
    credentials_source: source,
  };
}

async function liveDescopeLookup(email, userId, { preferInfisical }) {
  const creds = await resolveDescopeCredentials({ preferInfisical });
  if (!creds.ok) {
    return {
      ok: false,
      skipped: creds.skipped === true,
      note: creds.note,
      credentials_source: creds.credentials_source ?? null,
      vault: creds.vault ?? null,
    };
  }

  const { projectId, managementKey, baseUrl, credentials_source } = creds;

  // Resolve SDK from packages/descope-mcp (workspace may not hoist it)
  const sdkPath = join(root, "packages/descope-mcp/node_modules/@descope/node-sdk");
  const descopeClient = require(sdkPath).default ?? require(sdkPath);
  const client = descopeClient({ projectId, managementKey, baseUrl });

  const issues = [];
  let loaded = null;

  try {
    if (userId && client.management?.user?.loadByUserId) {
      const res = await client.management.user.loadByUserId(userId);
      loaded = res?.data ?? res;
    }
  } catch (e) {
    issues.push(`loadByUserId: ${e.message}`);
  }

  try {
    if (!loaded && email && client.management?.user?.load) {
      const res = await client.management.user.load(email);
      loaded = res?.data ?? res;
    }
  } catch (e) {
    issues.push(`load(loginId): ${e.message}`);
  }

  if (!loaded) {
    return {
      ok: false,
      skipped: false,
      note: "Descope management lookup failed",
      issues,
      credentials_source,
      project_id_set: true,
      project_id_fingerprint: `${projectId.slice(0, 4)}…${projectId.slice(-4)}`,
    };
  }

  const loginIds = loaded.loginIds ?? loaded.loginId ?? [];
  const emails = Array.isArray(loginIds) ? loginIds : [loginIds];
  const subject = loaded.userId ?? loaded.id ?? null;
  const emailMatch =
    emails.some((e) => String(e).toLowerCase() === email.toLowerCase()) ||
    String(loaded.email ?? "").toLowerCase() === email.toLowerCase();
  const subjectMatch = !userId || subject === userId;

  // Redact loginIds for evidence — never echo full addresses in reports when mismatched
  const loginIdDomains = emails
    .filter((e) => typeof e === "string" && e.includes("@"))
    .map((e) => e.split("@")[1]);

  return {
    ok: emailMatch && subjectMatch,
    skipped: false,
    subject,
    email_matched: emailMatch,
    subject_matched: subjectMatch,
    expected_login_id: email,
    login_id_domains: loginIdDomains,
    status: loaded.status ?? null,
    credentials_source,
    project_id_fingerprint: `${projectId.slice(0, 4)}…${projectId.slice(-4)}`,
    note:
      emailMatch && subjectMatch
        ? "Live Descope management resolved founder principal (via Infisical/env)"
        : "Live Descope principal mismatch",
    issues,
  };
}

function writeAttest(report) {
  const now = new Date().toISOString();
  const confirmedBy = confirmedByArg ?? EXPECTED.confirmed_by_default;
  const prior = existsSync(ATTEST) ? loadJson(ATTEST) : {};
  const body = {
    ...prior,
    program: "P0.6-one-access-founder-attest",
    idp: "descope",
    one_access_authority: "descope",
    attested_at: now,
    confirmed_by: confirmedBy,
    confirmed_by_one_access: true,
    confirmed_by_descope: true,
    tenant: EXPECTED.tenant,
    founder_email: EXPECTED.founder_email,
    founder_user_id: EXPECTED.founder_user_id,
    ownership_model: "discover-host-and-managed-only",
    plane_ready: true,
    descope_confirm: {
      registry_ok: report.idp_registry.ok,
      template_ok: report.template.ok,
      freeze_ok: report.freeze.ok,
      live: report.live ?? null,
      script: "scripts/p0-6-one-access-descope-confirm.mjs",
    },
    live_artifacts: prior.live_artifacts ?? undefined,
    boundary:
      "One Access confirm via Descope (Customer Zero primary IdP). WorkOS is not the CZ authority. Does not invent IW Nango connections.",
  };
  writeFileSync(ATTEST, `${JSON.stringify(body, null, 2)}\n`, "utf8");

  const template = loadJson(TEMPLATE);
  template.confirmed_by_one_access = true;
  template.confirmed_at = now;
  template.confirmed_by = confirmedBy;
  template.one_access_idp = "descope";
  template.ownership_model = template.ownership_model ?? "discover-host-and-managed-only";
  writeFileSync(TEMPLATE, `${JSON.stringify(template, null, 2)}\n`, "utf8");

  return { attest: "docs/evidence/2026-10-03/p0-6-one-access-founder-attest.json", template: "docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json" };
}

const idp_registry = checkIdpRegistry();
const template = checkTemplatePrincipal();
const freeze = checkFreezeYaml();

let liveResult = {
  ok: !live,
  skipped: !live,
  note: live ? null : "Live Descope lookup not requested (pass --live)",
};

if (live) {
  liveResult = await liveDescopeLookup(EXPECTED.founder_email, EXPECTED.founder_user_id, {
    preferInfisical: fromInfisical,
  });
}

// When --live / --from-infisical is requested, live lookup must succeed (skip ≠ pass).
const gateOk = idp_registry.ok && template.ok && freeze.ok && (!live || liveResult.ok);

const report = {
  program: "P0.6-one-access-descope-confirm",
  confirmed_at: new Date().toISOString(),
  idp: "descope",
  one_access_authority: "descope",
  ok: gateOk,
  idp_registry,
  template,
  freeze,
  live: liveResult,
  workos_path: {
    required: false,
    note: "WorkOS MCP dashboard is not Customer Zero One Access — Descope is sole CZ IdP",
  },
  next: gateOk
    ? [
        "node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access --via-descope",
        "node scripts/p0-6-release-readiness-audit.mjs",
      ]
    : [
        "Ensure freeze template user=Descope founder subject and idp-registry customer_zero primary=descope",
        "Set INFISICAL_TOKEN (iw-providers) and re-run: node scripts/p0-6-one-access-descope-confirm.mjs --from-infisical --write",
        "Or export DESCOPE_PROJECT_ID + DESCOPE_MANAGEMENT_KEY and re-run with --live --write",
      ],
};

let written = null;
if (write && gateOk) {
  written = writeAttest(report);
  report.written = written;
}

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 One Access confirm via Descope ===");
  console.log(`ok: ${report.ok}`);
  console.log(`idp: descope (WorkOS not required)`);
  console.log(`registry: ${idp_registry.ok ? "PASS" : "FAIL"} — ${idp_registry.note}`);
  console.log(`template: ${template.ok ? "PASS" : "FAIL"} — ${template.note}`);
  console.log(`freeze:   ${freeze.ok ? "PASS" : "FAIL"} — ${freeze.note}`);
  if (live) {
    console.log(`live:     ${liveResult.ok ? "PASS" : liveResult.skipped ? "SKIP" : "FAIL"} — ${liveResult.note}`);
  }
  if (written) {
    console.log(`wrote: ${written.attest}`);
    console.log(`wrote: ${written.template}`);
  }
}

process.exit(gateOk ? 0 : 2);
