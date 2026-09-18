#!/usr/bin/env node
/**
 * vault-set — create or update a secret in the Infisical vault.
 * Used by the secrets-vault dispatch workflow; never echoes the value.
 *
 * Env: INFISICAL_TOKEN (rw service token), SECRET_NAME, SECRET_VALUE,
 *      INFISICAL_ENV (prod), INFISICAL_PATH (/), SECRET_COMMENT.
 */
const PROJECT = process.env.INFISICAL_PROJECT_ID || "6b21acb7-79c9-48bf-82e7-bf1a4dc9c031";
const ENV = process.env.INFISICAL_ENV || "prod";
const PATH_ = process.env.INFISICAL_PATH || "/";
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

const base = "https://app.infisical.com/api/v3/secrets/raw";
const headers = { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" };

const exists = await fetch(
  `${base}/${NAME}?environment=${ENV}&workspaceId=${PROJECT}&secretPath=${encodeURIComponent(PATH_)}`,
  { headers }
).then((r) => r.status === 200);

const body = {
  workspaceId: PROJECT,
  environment: ENV,
  secretPath: PATH_,
  secretValue: VALUE,
  secretComment: process.env.SECRET_COMMENT || "",
  skipMultilineEncoding: false,
};

const r = await fetch(`${base}/${NAME}`, {
  method: exists ? "PATCH" : "POST",
  headers,
  body: JSON.stringify(body),
});
if (!r.ok) {
  const t = await r.text();
  console.error(`infisical ${r.status}: ${t.slice(0, 200)}`);
  process.exit(1);
}
console.log(`${exists ? "updated" : "created"} ${NAME} (${ENV}${PATH_ === "/" ? "" : PATH_}) — value not echoed`);
