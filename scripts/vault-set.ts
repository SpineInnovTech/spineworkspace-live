#!/usr/bin/env -S pnpm exec tsx
/**
 * vault-set — create or update a secret in Infisical using vault targets from YAML.
 *
 *   SPINE_ENV=test INFISICAL_TOKEN=… SECRET_NAME=… SECRET_VALUE=… pnpm exec tsx scripts/vault-set.ts
 */
import { resolveSpineVaultContext } from "@spineworkspace/config/vault-context";

const TOKEN = process.env.INFISICAL_TOKEN;
const NAME = process.env.SECRET_NAME;
const VALUE = process.env.SECRET_VALUE;

if (!TOKEN || !NAME || VALUE === undefined) {
  console.error("need INFISICAL_TOKEN, SECRET_NAME, SECRET_VALUE");
  process.exit(1);
}
if (!/^[A-Z][A-Z0-9_]{2,80}$/.test(NAME)) {
  console.error("SECRET_NAME must be UPPER_SNAKE_CASE");
  process.exit(1);
}

const ctx = resolveSpineVaultContext({ spineEnv: process.env.SPINE_ENV });
const { projectId, environment, path } = ctx.infisical;

const base = "https://app.infisical.com/api/v3/secrets/raw";
const headers = { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" };

const exists = await fetch(
  `${base}/${NAME}?environment=${environment}&workspaceId=${projectId}&secretPath=${encodeURIComponent(path)}`,
  { headers },
).then((r) => r.status === 200);

const body = {
  workspaceId: projectId,
  environment,
  secretPath: path,
  secretValue: VALUE,
  secretComment: process.env.SECRET_COMMENT || "",
  skipMultilineEncoding: false,
};

const url = exists ? `${base}/${NAME}` : base;
const method = exists ? "PATCH" : "POST";
const r = await fetch(url, { method, headers, body: JSON.stringify(body) });
if (!r.ok) {
  const t = await r.text();
  console.error(`infisical ${method} ${r.status}: ${t.slice(0, 200)}`);
  process.exit(1);
}
console.log(`${exists ? "updated" : "created"} ${NAME} (${environment}${path === "/" ? "" : path})`);
