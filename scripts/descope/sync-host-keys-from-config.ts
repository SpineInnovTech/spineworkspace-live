#!/usr/bin/env -S pnpm exec tsx
/**
 * Re-mint Descope host access keys (from config/hosts/host-adapters.json) and push
 * cleartext to Infisical using vault + identity settings from platform YAML.
 *
 *   SPINE_ENV=test INFISICAL_TOKEN=… pnpm exec tsx scripts/descope/sync-host-keys-from-config.ts \
 *     --keys-out ~/.config/spineworkspace/descope-host-keys.json --remint --apply
 *
 * Never logs secret values.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { hostAdapters } from "./bootstrap-project.ts";
import { resolveSpineVaultContext } from "@spineworkspace/config/vault-context";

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

function loadInfisicalDotenv(ctx: ReturnType<typeof resolveSpineVaultContext>) {
  const { infisical } = ctx;
  const out = execFileSync(
    "infisical",
    [
      "export",
      "--env",
      infisical.environment,
      "--format=dotenv",
      "--projectId",
      infisical.projectId,
      "--path",
      infisical.path,
    ],
    { encoding: "utf8", env: process.env },
  );
  const get = (k: string) => {
    const line = out.split("\n").find((l) => l.startsWith(`${k}=`));
    if (!line) return "";
    return trimSecret(line.slice(k.length + 1));
  };
  return {
    projectId: get("DESCOPE_PROJECT_ID") || ctx.descope.projectId,
    managementKey: get(ctx.descope.managementKeySecretRef),
  };
}

async function mgmt(baseUrl: string, projectId: string, key: string, method: string, path: string, body?: unknown) {
  const root = baseUrl.replace(/\/+$/, "");
  const res = await fetch(`${root}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${projectId}:${key}`,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, json: await res.json().catch(() => ({})) };
}

async function main() {
  const ctx = resolveSpineVaultContext({
    spineEnv: opt("spine-env") ?? process.env.SPINE_ENV,
    deployment: opt("deployment"),
  });
  const keysOut = resolve(opt("keys-out") ?? join(tmpdir(), "spineworkspace-descope-host-keys.json"));
  const apply = flag("apply");
  if (apply && !flag("confirm")) {
    throw new Error("--apply requires --confirm (writes Descope + Infisical)");
  }

  const { projectId, managementKey } = loadInfisicalDotenv(ctx);
  if (!managementKey) {
    throw new Error(`Missing Infisical secret ${ctx.descope.managementKeySecretRef} (${ctx.infisical.slug}/${ctx.infisical.environment})`);
  }

  const baseUrl = ctx.descope.baseUrl;
  const probe = await mgmt(baseUrl, projectId, managementKey, "GET", "/v1/mgmt/project");
  if (probe.status !== 200) {
    throw new Error(`Descope management key invalid for ${projectId.slice(0, 8)}…: HTTP ${probe.status}`);
  }
  console.log(`Descope OK (${probe.json.name ?? "unnamed"}) · YAML layers: ${ctx.layers.join(", ")}`);

  const repoRoot = resolve(import.meta.dirname, "../..");
  if (flag("remint")) {
    const search = await mgmt(baseUrl, projectId, managementKey, "POST", "/v1/mgmt/accesskey/search", { tenantIds: [] });
    if (search.status !== 200) throw new Error(`accesskey/search failed: ${search.status}`);
    for (const h of hostAdapters(repoRoot)) {
      const name = `iw-host-${h.id}`;
      const match = (search.json.keys || []).find((k: { name?: string; status?: string }) => k.name === name && k.status === "active");
      if (!match) {
        console.log(`deactivate skip: ${name}`);
        continue;
      }
      const d = await mgmt(baseUrl, projectId, managementKey, "POST", "/v1/mgmt/accesskey/deactivate", { id: match.id });
      console.log(`deactivate ${name} id=${match.id} HTTP=${d.status}`);
    }
  }

  const hostTenant = opt("host-tenant") ?? ctx.descope.hostTenant;
  if (!hostTenant) {
    throw new Error(
      "--host-tenant is required (or identity.descope.hostTenant in YAML). Customer Zero is not a default."
    );
  }

  const bootArgs = [
    "exec",
    "tsx",
    "scripts/descope/bootstrap-project.ts",
    ...(apply ? ["--apply", `--confirm-project=${projectId}`] : []),
    `--keys-out=${keysOut}`,
    `--host-tenant=${hostTenant}`,
    "--verify",
  ];
  const e2eUser = opt("e2e-user") ?? process.env.UAT_E2E_LOGIN_ID;
  if (e2eUser) bootArgs.push(`--e2e-user=${e2eUser}`);

  const env = {
    ...process.env,
    DESCOPE_PROJECT_ID: projectId,
    DESCOPE_MANAGEMENT_KEY: managementKey,
    DESCOPE_BASE_URL: baseUrl,
  };
  const boot = spawnSync("pnpm", bootArgs, { cwd: repoRoot, env, encoding: "utf8" });
  if (boot.status !== 0) {
    console.error(boot.stderr || boot.stdout);
    throw new Error("bootstrap-project failed");
  }

  if (!apply) {
    console.log("Dry-run complete (pass --apply --confirm to mint + push Infisical)");
    return;
  }

  if (!existsSync(keysOut)) throw new Error(`keys file missing: ${keysOut}`);
  const store = JSON.parse(readFileSync(keysOut, "utf8")) as Record<string, { cleartext?: string }>;
  const sets: string[] = [];
  for (const h of hostAdapters(repoRoot)) {
    const entry = store[h.secretName];
    if (entry?.cleartext) sets.push(`${h.secretName}=${entry.cleartext}`);
  }
  const pid = projectId;
  sets.push(`DESCOPE_PROJECT_ID=${pid}`);
  sets.push(`DESCOPE_ISSUER=${baseUrl.replace(/\/+$/, "")}/v1/apps/${pid}`);
  sets.push(`DESCOPE_JWKS_URL=${baseUrl.replace(/\/+$/, "")}/${pid}/.well-known/jwks.json`);
  sets.push(`DESCOPE_DISCOVERY_URL=${baseUrl.replace(/\/+$/, "")}/v1/apps/${pid}/.well-known/openid-configuration`);

  const inf = spawnSync(
    "infisical",
    [
      "secrets",
      "set",
      ...sets,
      "--env",
      ctx.infisical.environment,
      "--path",
      ctx.infisical.path,
      "--projectId",
      ctx.infisical.projectId,
    ],
    { encoding: "utf8", env: process.env },
  );
  if (inf.status !== 0) {
    console.error(inf.stderr || inf.stdout);
    throw new Error("infisical secrets set failed");
  }
  chmodSync(keysOut, 0o600);
  console.log(`Infisical updated (${sets.length} keys) · host cleartext file: ${keysOut}`);
}

main().catch((e) => {
  console.error(String(e?.message ?? e));
  process.exit(1);
});
