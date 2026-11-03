#!/usr/bin/env tsx
/**
 * Mint a Descope test-user session (mgmt OTP) and run demo dry-run — JWT never printed.
 *
 *   set -a && source .envrc.local && set +a   # vault token only; identity from platform config + vault
 *   eval "$(bash scripts/uat/load-identity-from-vault.sh)"   # optional: export into shell
 *   pnpm exec tsx scripts/uat/run-dry-run-with-descope-otp.ts \
 *     --gateway-url <gateway origin, e.g. http://localhost:8786>
 */
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  resolveAuthProviderManagementKey,
  resolveAuthProviderProjectId,
} from "./resolve-identity-secrets.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const argv = process.argv.slice(2);
const opt = (name: string) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
};
const gatewayUrl = opt("gateway-url");
if (!gatewayUrl) {
  console.error("--gateway-url is required (the TEST fleet was removed; there is no default target).");
  process.exit(2);
}
const persona = opt("persona") || "demo";
const loginId =
  opt("login-id") ||
  (persona === "new"
    ? `uat-new-${new Date().toISOString().slice(0, 10)}@spineworkspace.test`
    : "owner@demo-uat-acme.example");
const projectId = resolveAuthProviderProjectId();

// #region agent log
function agentDebugLog(hypothesisId: string, location: string, message: string, data: Record<string, unknown>) {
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
      runId: "descope-otp-e2e",
    }),
  }).catch(() => {});
}
// #endregion

async function descope(
  mgmtKey: string,
  method: string,
  path: string,
  body?: unknown,
  auth: "mgmt" | "project" = "mgmt"
) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (auth === "mgmt") headers.Authorization = `Bearer ${projectId}:${mgmtKey}`;
  else if (auth === "project") headers.Authorization = `Bearer ${projectId}`;
  const res = await fetch(`https://api.descope.com${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

function decodeClaims(jwt: string): Record<string, unknown> {
  const p = jwt.split(".")[1];
  if (!p) return {};
  const b64 = p.replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
}

async function main() {
  const key = resolveAuthProviderManagementKey();
  if (!key) {
    console.error(JSON.stringify({ ok: false, step: "preflight", error: "identity management key unset" }));
    process.exit(1);
  }

  const probe = await descope(key, "GET", "/v1/mgmt/project");
  agentDebugLog("H3", "run-dry-run-with-descope-otp.ts:probe", "mgmt project", {
    status: probe.status,
    error: probe.json?.errorCode || probe.json?.error,
  });
  if (probe.status !== 200) {
    console.error(JSON.stringify({ ok: false, step: "mgmt_probe", status: probe.status, error: probe.json }));
    process.exit(1);
  }

  let gen = await descope(key, "POST", "/v1/mgmt/tests/generate/otp", {
    loginId,
    deliveryMethod: "email",
  });
  if (persona === "new" && gen.status === 404) {
    const created = await descope(key, "POST", "/v1/mgmt/user/create/test", {
      loginId,
      email: loginId,
      verifiedEmail: true,
      name: loginId.split("@")[0],
    });
    agentDebugLog("H3", "run-dry-run-with-descope-otp.ts:create-test-user", "create test user", {
      status: created.status,
      hasUser: Boolean(created.json?.user?.userId),
    });
    if (created.status !== 200 || !created.json?.user?.userId) {
      console.error(JSON.stringify({ ok: false, step: "create_test_user", status: created.status, error: created.json }));
      process.exit(1);
    }
    gen = await descope(key, "POST", "/v1/mgmt/tests/generate/otp", {
      loginId,
      deliveryMethod: "email",
    });
  }
  agentDebugLog("H3", "run-dry-run-with-descope-otp.ts:otp-gen", "generate otp", {
    status: gen.status,
    hasCode: Boolean(gen.json?.code),
  });
  if (gen.status !== 200 || !gen.json?.code) {
    console.error(JSON.stringify({ ok: false, step: "otp_generate", status: gen.status, error: gen.json }));
    process.exit(1);
  }

  const ver = await descope(
    key,
    "POST",
    "/v1/auth/otp/verify/email",
    { loginId, code: gen.json.code },
    "project"
  );
  const sessionJwt = ver.json?.sessionJwt as string | undefined;
  const claims = sessionJwt ? decodeClaims(sessionJwt) : {};
  agentDebugLog("H3", "run-dry-run-with-descope-otp.ts:otp-verify", "verify otp", {
    status: ver.status,
    hasSessionJwt: Boolean(sessionJwt),
    iss: claims.iss,
    kid_hint: sessionJwt?.split(".")?.[0] ? "present" : "missing",
    sub: claims.sub,
  });
  if (ver.status !== 200 || !sessionJwt) {
    console.error(JSON.stringify({ ok: false, step: "otp_verify", status: ver.status, error: ver.json }));
    process.exit(1);
  }

  console.log(
    JSON.stringify({
      ok: true,
      step: "session_minted",
      loginId,
      persona,
      claims: { sub: claims.sub, iss: claims.iss, exp: claims.exp },
      gateway: gatewayUrl,
    })
  );

  const dryRunArgs = ["exec", "tsx", "scripts/uat/dry-run-demo-tenant.ts", "--gateway-url", gatewayUrl];
  if (persona === "new") dryRunArgs.push("--persona", "new");
  const out = execFileSync("pnpm", dryRunArgs, {
    cwd: root,
    env: { ...process.env, UAT_BEARER: sessionJwt, UAT_DRY_RUN_ID: persona === "new" ? "descope-otp-e2e-new" : "descope-otp-e2e" },
    encoding: "utf8",
    maxBuffer: 10 * 1024 * 1024,
  });
  process.stdout.write(out);
}

main().catch((e) => {
  console.error(JSON.stringify({ ok: false, step: "fatal", error: String(e?.message || e) }));
  process.exit(1);
});
