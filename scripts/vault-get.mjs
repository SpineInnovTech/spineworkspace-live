#!/usr/bin/env node
/**
 * vault-get — fetch a secret value from the Infisical vault.
 * Prints ONLY the raw value to stdout so it can be piped into other tools
 * (e.g. `node scripts/vault-get.mjs SERVICE_SECRET | wrangler secret put SERVICE_SECRET`).
 * Treat the output as sensitive: do not log or commit it.
 *
 * Usage: node scripts/vault-get.mjs <SECRET_NAME>
 * Env: INFISICAL_TOKEN (ro/rw service token), INFISICAL_ENV (prod),
 *      INFISICAL_PATH (/), INFISICAL_PROJECT_ID (iw-providers).
 */
const PROJECT = process.env.INFISICAL_PROJECT_ID || "6b21acb7-79c9-48bf-82e7-bf1a4dc9c031";
const ENV = process.env.INFISICAL_ENV || "prod";
const PATH_ = process.env.INFISICAL_PATH || "/";
const TOKEN = process.env.INFISICAL_TOKEN;
const NAME = process.argv[2] || process.env.SECRET_NAME;

if (!TOKEN || !NAME) {
  console.error("need INFISICAL_TOKEN and a SECRET_NAME argument");
  process.exit(1);
}
if (!/^[A-Z][A-Z0-9_]{2,80}$/.test(NAME)) {
  console.error("SECRET_NAME must be UPPER_SNAKE_CASE");
  process.exit(1);
}

const base = "https://app.infisical.com/api/v3/secrets/raw";
const url = `${base}/${NAME}?environment=${ENV}&workspaceId=${PROJECT}&secretPath=${encodeURIComponent(PATH_)}`;

const r = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}` } });
if (r.status === 404) {
  console.error(`${NAME} not found (${ENV}${PATH_ === "/" ? "" : PATH_})`);
  process.exit(1);
}
if (!r.ok) {
  const t = await r.text();
  console.error(`infisical ${r.status}: ${t.slice(0, 200)}`);
  process.exit(1);
}
const body = await r.json();
const value = body?.secret?.secretValue;
if (typeof value !== "string") {
  console.error("unexpected response shape: no secret.secretValue");
  process.exit(1);
}
process.stdout.write(value);
