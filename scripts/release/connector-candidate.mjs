// Stage the broker secret with reviewed Connector code, never on the old active Worker.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { cloudflareClient } from "./frontend-routes.mjs";
import { frontendReleaseMessage, uploadedFrontendVersion } from "./frontend-version.mjs";
import { assertManagedIntegrationBindings } from "./managed-integrations-version.mjs";
import { verificationEnvironment } from "../verification/run-verification.mjs";

function uploadArguments(tag, sha, secretFile) {
  return ["exec", "wrangler", "versions", "upload", "-c", "services/connector/wrangler.toml", "--env", "prod",
    "--secrets-file", secretFile, "--tag", tag, "--message", frontendReleaseMessage(sha)];
}

export function connectorUploadFailure(error) {
  // Wrangler can include request details in its output. Emit only fixed categories
  // and a numeric API code, never raw output, secret values, paths or arguments.
  const output = String(error?.stdout || "") + String(error?.stderr || "");
  const reason = /Unknown arguments?:/i.test(output) ? "unsupported Wrangler argument"
    : /authentication error|unauthorized|authentication required/i.test(output) ? "Cloudflare authentication rejected"
    : /could not resolve|build failed|transform failed/i.test(output) ? "Worker build failed"
    : "Wrangler command rejected";
  const apiCode = output.match(/\[code:\s*(\d{4,6})\]/i)?.[1];
  return new Error(`Connector candidate upload failed: ${reason}${apiCode ? ` (Cloudflare code ${apiCode})` : ""}; no activation was attempted`);
}

function runWrangler(args, env) {
  try { execFileSync("pnpm", args, { env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 8 * 1024 * 1024 }); }
  catch (error) { throw connectorUploadFailure(error); }
}

export async function preflightConnectorCandidate({ sha, env = process.env, runUpload = runWrangler, temporaryRoot = tmpdir() }) {
  const message = frontendReleaseMessage(sha);
  const directory = mkdtempSync(join(temporaryRoot, "spine-connector-preflight-"));
  try {
    const secretFile = join(directory, "secrets.json");
    writeFileSync(secretFile, JSON.stringify({ NANGO_SECRET_KEY: "synthetic-preflight-broker-secret", GATEWAY_CONNECTOR_AUTH_SECRET: "synthetic-preflight-assertion-secret" }), { mode: 0o600, flag: "wx" });
    const args = uploadArguments(`preflight-${sha.slice(0, 12)}`, sha, secretFile);
    // Exercise the exact upload command against the pinned CLI without auth,
    // an upload or a deployment. Only synthetic values reach this dry run.
    await runUpload([...args, "--dry-run", "--outdir", join(directory, "build")], verificationEnvironment("candidate-fixtures", env));
    return message;
  } finally { rmSync(directory, { recursive: true, force: true }); }
}

export function connectorCandidateSecrets(env) {
  const names = { NANGO_SECRET_KEY: "NANGO_PROD_API_KEY", GATEWAY_CONNECTOR_AUTH_SECRET: "GATEWAY_CONNECTOR_AUTH_SECRET" };
  return Object.fromEntries(Object.entries(names).map(([binding, name]) => {
    const value = env[name];
    if (typeof value !== "string" || value.trim().length < 16)
      throw new Error(`Connector candidate requires vault-backed ${name} in the protected CI environment`);
    return [binding, value.trim()];
  }));
}
export function assertConnectorPublicationAuthority(env) {
  const branch = env.GITHUB_ACTIONS === "true" ? env.GITHUB_REF_NAME : env.CIRCLE_BRANCH;
  if (env.CI !== "true" || branch !== "main" || env.RELEASE_VALIDATE_ONLY === "true" ||
    !["release", "hotfix"].includes(env.RELEASE_MODE) || !(env.CIRCLE_WORKFLOW_ID || env.GITHUB_RUN_ID) ||
    env.CLOUDFLARE_ACCOUNT_ID !== "3b815e3cd31a7ce892c2c65ea8873387")
    throw new Error("Connector candidate upload requires the protected production publication job");
}
export async function uploadConnectorCandidate({ tag, sha, env, request, runUpload, temporaryRoot = tmpdir() }) {
  assertConnectorPublicationAuthority(env);
  if (!/^[a-zA-Z0-9-]{1,63}$/.test(tag || "")) throw new Error("Expected immutable release tag");
  frontendReleaseMessage(sha);
  const secrets = connectorCandidateSecrets(env);
  const directory = mkdtempSync(join(temporaryRoot, "spine-connector-candidate-"));
  const secretFile = join(directory, "secrets.json");
  try {
    writeFileSync(secretFile, JSON.stringify(secrets), { mode: 0o600, flag: "wx" });
    await runUpload(uploadArguments(tag, sha, secretFile));
    const path = `/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/workers/scripts/spineworkspace-connector`;
    const versionId = uploadedFrontendVersion(await request("GET", `${path}/versions`), tag, sha);
    assertManagedIntegrationBindings("connector", await request("GET", `${path}/versions/${versionId}`));
    return versionId;
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}
export function connectorSecretInventory(bindings) {
  if (!Array.isArray(bindings)) throw new Error("Connector binding inventory is unavailable");
  return bindings.filter(binding => ["secret_text", "secrets_store_secret"].includes(binding.type))
    .map(binding => ({ name: binding.name, type: binding.type }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
export function assertConnectorRollbackSecrets(receipt, versionId, currentBindings) {
  if (receipt?.schema !== "spineworkspace/connector-secret-predecessor/v1" || receipt.versionId !== versionId ||
    !Array.isArray(receipt.bindings) || JSON.stringify(receipt.bindings) !== JSON.stringify(connectorSecretInventory(currentBindings)))
    throw new Error("Connector rollback changed secret bindings; do not force new credentials onto old code");
}
async function main() {
  const [action, versionId, file] = process.argv.slice(2);
  if (action === "preflight") {
    await preflightConnectorCandidate({ sha: versionId });
    console.log("Connector version-upload dry run passed with synthetic secrets; no publication performed");
    return;
  }
  if (["snapshot", "verify-rollback", "validate-snapshot"].includes(action)) {
    if (!/^[a-f0-9-]{36}$/.test(versionId || "") || !file) throw new Error("Expected recorded Connector version and receipt path");
    if (action === "validate-snapshot") {
      const receipt = JSON.parse(readFileSync(file, "utf8"));
      assertConnectorRollbackSecrets(receipt, versionId, receipt.bindings);
      return;
    }
    const request = cloudflareClient();
    const path = `/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/workers/scripts/spineworkspace-connector`;
    if (action === "snapshot") {
      const version = await request("GET", `${path}/versions/${versionId}`);
      writeFileSync(file, JSON.stringify({ schema: "spineworkspace/connector-secret-predecessor/v1", versionId,
        bindings: connectorSecretInventory(version?.resources?.bindings) }, null, 2) + "\n");
    } else {
      const settings = await request("GET", `${path}/settings`);
      assertConnectorRollbackSecrets(JSON.parse(readFileSync(file, "utf8")), versionId, settings.bindings);
    }
    return;
  }
  const [tag, sha] = process.argv.slice(2);
  if (execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim() !== sha)
    throw new Error("Connector candidate must match the checked-out immutable source");
  const version = await uploadConnectorCandidate({ tag, sha, env: process.env, request: cloudflareClient(),
    runUpload: async args => runWrangler(args, process.env),
  });
  console.log(version);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
