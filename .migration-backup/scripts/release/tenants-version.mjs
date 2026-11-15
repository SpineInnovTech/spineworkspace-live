import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";
import { cloudflareClient } from "./frontend-routes.mjs";
import { readReleaseTargetConfigs, releaseEnvironment } from "./circleci-release-plan.mjs";
import { frontendReleaseMessage } from "./frontend-version.mjs";

export const TENANTS_ACCOUNT = "3b815e3cd31a7ce892c2c65ea8873387";
export const TENANTS_DATABASES = Object.freeze({
  prod: "782ba037-7c68-4ac8-ad0a-9e7f2ceab63a",
  test: "6d70293f-713a-4545-98be-0f45a3b339d4",
});
const binding = (bindings, name) => {
  const matches = bindings?.filter(item => item?.name === name) ?? [];
  if (matches.length !== 1) throw new Error(`Expected exactly one ${name} binding`);
  return matches[0];
};
function issuer(value) {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.hash || url.search)
    throw new Error("Expected HTTPS identity issuer without credentials or query");
  return url.toString().replace(/\/+$/, "");
}
export function assertTenantsSource(configs, environment = "prod") {
  const lane = configs.tenants?.env?.[releaseEnvironment("tenants", environment)];
  const gateway = configs.gateway?.env?.[environment];
  const worker = environment === "prod" ? "spineworkspace-tenants" : "spineworkspace-tenants-test";
  const databaseId = TENANTS_DATABASES[environment];
  const ownerDatabases = lane?.d1_databases?.filter(item => item.binding === "DB") ?? [];
  const gatewayDatabases = gateway?.d1_databases?.filter(item => item.binding === "DB") ?? [];
  if (!lane || lane.name !== worker || lane.account_id !== TENANTS_ACCOUNT ||
      ownerDatabases.length !== 1 || ownerDatabases[0].database_id !== databaseId)
    throw new Error("Unexpected Tenants Worker, account or D1 target");
  if (gatewayDatabases.length !== 1 || gatewayDatabases[0].database_id !== databaseId ||
      !lane.vars?.NEON_AUTH_URL || !gateway.vars?.NEON_AUTH_URL ||
      issuer(lane.vars.NEON_AUTH_URL) !== issuer(gateway.vars.NEON_AUTH_URL))
    throw new Error("Tenants identity issuer or membership database differs from Gateway");
  if (environment === "prod") {
    const owners = gateway.services?.filter(item => item.binding === "TENANTS") ?? [];
    if (owners.length !== 1 || owners[0].service !== worker || owners[0].entrypoint ||
        (owners[0].environment && owners[0].environment !== "production"))
      throw new Error("Gateway must address the exact standalone Tenants owner");
  }
  return { worker, databaseId, issuer: lane.vars.NEON_AUTH_URL };
}
export function assertTenantSecretMetadata(bindings, name = "CONTEXT_GATEWAY_ASSERTION_SECRET") {
  if (binding(bindings, name).type !== "secret_text")
    throw new Error(`Required existing secret_text ${name} is missing`);
}
export function assertGatewayTenantsBindings(version) {
  const bindings = version?.resources?.bindings;
  assertTenantSecretMetadata(bindings, "TENANTS_GATEWAY_ASSERTION_SECRET");
  const owner = binding(bindings, "TENANTS"), db = binding(bindings, "DB");
  if (owner.type !== "service" || owner.service !== "spineworkspace-tenants" || owner.entrypoint ||
      (owner.environment && owner.environment !== "production"))
    throw new Error("Active Gateway must address the exact standalone Tenants owner");
  if (db.type !== "d1" || (db.database_id ?? db.id) !== TENANTS_DATABASES.prod)
    throw new Error("Active Gateway and Tenants membership databases differ");
}
export function assertTenantsBindings(version, configs, sha) {
  const expected = assertTenantsSource(configs);
  const bindings = version?.resources?.bindings;
  assertTenantSecretMetadata(bindings);
  const db = binding(bindings, "DB"), auth = binding(bindings, "NEON_AUTH_URL");
  if (db.type !== "d1" || (db.database_id ?? db.id) !== expected.databaseId)
    throw new Error("Active Tenants membership database differs from the reviewed target");
  if (auth.type !== "plain_text" || auth.text !== expected.issuer)
    throw new Error("Active Tenants identity issuer differs from Gateway");
  if (sha && version?.annotations?.["workers/message"] !== frontendReleaseMessage(sha))
    throw new Error("Active Tenants version does not identify the release source SHA");
  return expected;
}
export async function preflightTenants({ request, configs = readReleaseTargetConfigs(["tenants", "gateway"]), account = TENANTS_ACCOUNT }) {
  if (account !== TENANTS_ACCOUNT) throw new Error("Unexpected Tenants account");
  const expected = assertTenantsSource(configs);
  const settings = await request("GET", `/accounts/${account}/workers/scripts/${expected.worker}/settings`);
  assertTenantSecretMetadata(settings?.bindings);
  const gateway = await request("GET", `/accounts/${account}/workers/scripts/spineworkspace-gateway/settings`);
  assertGatewayTenantsBindings({ resources: { bindings: gateway?.bindings } });
  // Presence is deliberately not proof that separately provisioned values match.
  return { ...expected, requiredSecretMetadataVerified: true, assertionValueMatchVerified: false };
}
async function main() {
  const [action, output, sha] = process.argv.slice(2);
  if (!output) throw new Error("Tenants verification requires an evidence output path");
  const request = cloudflareClient(), configs = readReleaseTargetConfigs(["tenants", "gateway"]);
  const preflight = await preflightTenants({ request, configs, account: process.env.CLOUDFLARE_ACCOUNT_ID });
  let receipt = { action, ...preflight };
  if (action !== "preflight") {
    if (!/^[a-f0-9-]{36}$/.test(action || "") || !/^[a-f0-9]{40}$/.test(sha || ""))
      throw new Error("Expected immutable Tenants version and source SHA");
    const version = await request("GET", `/accounts/${TENANTS_ACCOUNT}/workers/scripts/${preflight.worker}/versions/${action}`);
    if (version?.id !== action) throw new Error("Tenants version identity mismatch");
    assertTenantsBindings(version, configs, sha);
    receipt = { ...receipt, versionId: action, sourceCommitSha: sha, bindingsVerified: true };
  }
  writeFileSync(output, JSON.stringify(receipt, null, 2) + "\n");
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
