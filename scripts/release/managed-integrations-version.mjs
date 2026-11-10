import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { cloudflareClient } from "./frontend-routes.mjs";
import { readReleaseTargetConfigs } from "./circleci-release-plan.mjs";

const DATABASE_ID = "782ba037-7c68-4ac8-ad0a-9e7f2ceab63a";
const requiredSecrets = target => target === "gateway"
  ? ["GATEWAY_CONNECTOR_AUTH_SECRET"] : ["GATEWAY_CONNECTOR_AUTH_SECRET", "NANGO_SECRET_KEY"];

function assertTarget(target) {
  if (!["gateway", "connector"].includes(target)) throw new Error("Unknown managed integration owner");
}
export function assertManagedIntegrationSecrets(target, bindings) {
  assertTarget(target);
  for (const name of requiredSecrets(target)) {
    if (!bindings?.some(binding => binding.name === name && binding.type === "secret_text"))
      throw new Error(`${target} requires vault-backed secret_text ${name}`);
  }
}
export function assertManagedIntegrationBindings(target, version) {
  assertTarget(target);
  const bindings = version?.resources?.bindings;
  assertManagedIntegrationSecrets(target, bindings);
  if (!bindings.some(binding => binding.name === "MANAGED_CONNECTION_ENVIRONMENT" &&
    binding.type === "plain_text" && binding.text === "production"))
    throw new Error(`${target} managed connection environment must be production`);
  const databaseBinding = target === "gateway" ? "DB" : "EDGE_DB";
  if (!bindings.some(binding => binding.name === databaseBinding && binding.type === "d1" && (binding.database_id ?? binding.id) === DATABASE_ID))
    throw new Error(`${target} managed connections require the reviewed production D1`);
  const ownerBinding = target === "gateway" ? "CONNECTOR" : "LOADER";
  const ownerService = target === "gateway" ? "spineworkspace-connector" : "spineworkspace-loader";
  if (!bindings.some(binding => binding.name === ownerBinding && binding.type === "service" && binding.service === ownerService && !binding.entrypoint))
    throw new Error(`${target} requires the production ${ownerBinding} owner`);
  const brokerUrl = bindings.find(binding => binding.name === "NANGO_BASE_URL");
  if (brokerUrl && (brokerUrl.type !== "plain_text" || brokerUrl.text !== "https://api.nango.dev"))
    throw new Error(`${target} Nango origin is not the approved broker`);
  if (bindings.some(binding => ["HUBSPOT_PERSONAL_CONNECTION_ENVIRONMENT", "HUBSPOT_APPROVED_CONNECTIONS"].includes(binding.name) &&
    (binding.type !== "plain_text" || binding.text?.trim())))
    throw new Error(`${target} personal HubSpot data operations require a separately reviewed production release`);
}
export async function preflightManagedIntegrations(target, request, account, root = process.cwd(), env = process.env) {
  assertTarget(target);
  const lane = readReleaseTargetConfigs([target], root)[target].env.prod;
  if (lane.vars?.MANAGED_CONNECTION_ENVIRONMENT !== "production") throw new Error(`${target} source does not configure production managed connections`);
  if (target === "connector") {
    // New secrets are staged on the candidate version. Never provision them on
    // the legacy active Connector merely to satisfy a preflight.
    const { connectorCandidateSecrets } = await import("./connector-candidate.mjs");
    if (env.RELEASE_VALIDATE_ONLY !== "true") connectorCandidateSecrets(env);
    return;
  }
  const settings = await request("GET", `/accounts/${account}/workers/scripts/spineworkspace-${target}/settings`);
  assertManagedIntegrationSecrets(target, settings.bindings);
}
async function main() {
  const [target, action] = process.argv.slice(2);
  assertTarget(target);
  const request = cloudflareClient(), account = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (action === "preflight") return preflightManagedIntegrations(target, request, account);
  if (!/^[a-f0-9-]{36}$/.test(action || "")) throw new Error("Expected preflight or immutable active version ID");
  assertManagedIntegrationBindings(target, await request("GET", `/accounts/${account}/workers/scripts/spineworkspace-${target}/versions/${action}`));
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
