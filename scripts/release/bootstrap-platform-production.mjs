// One-time protected preparation. Never moves routes or overwrites an existing Worker.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { cloudflareClient, CloudflareHttpError } from "./frontend-routes.mjs";
import { validateGitHubRelease } from "./github-production.mjs";
const account = "3b815e3cd31a7ce892c2c65ea8873387";
const workerPath = `/accounts/${account}/workers/scripts/spineworkspace-platform`;
const domainsPath = `/accounts/${account}/workers/domains`;

export async function bootstrapPlatform({ env, sha, request, deploy, temporaryRoot = tmpdir() }) {
  const runUrl = validateGitHubRelease(env, sha);
  if (env.CI !== "true" || env.CLOUDFLARE_ACCOUNT_ID !== account ||
    env.GITHUB_WORKFLOW_REF !== "SpineInnovTech/spineworkspace-live/.github/workflows/bootstrap-platform-production.yml@refs/heads/main")
    throw new Error("Platform bootstrap requires its protected production workflow");
  if (typeof env.IW_ONBOARDING_SECRET !== "string" || env.IW_ONBOARDING_SECRET.trim().length < 32)
    throw new Error("Platform bootstrap requires the existing shared sign-in secret");
  const before = await request("GET", domainsPath);
  const host = before.find(domain => domain.hostname === "platform.spineworkspace.com");
  if (host?.service !== "spineworkspace-web" || host.environment !== "production" ||
    before.some(domain => domain.service === "spineworkspace-platform"))
    throw new Error("Platform bootstrap requires the existing Web-owned host and no Platform domains");
  try {
    await request("GET", `${workerPath}/settings`);
  } catch (error) {
    if (!(error instanceof CloudflareHttpError) || error.status !== 404) throw error;
    // Only an authenticated, exact Worker 404 admits creation.
    const directory = mkdtempSync(join(temporaryRoot, "spine-platform-bootstrap-"));
    const file = join(directory, "secrets.json");
    const tag = `bootstrap-${sha.slice(0, 12)}-${env.GITHUB_RUN_ID}`;
    try {
      writeFileSync(file, JSON.stringify({ IW_ONBOARDING_SECRET: env.IW_ONBOARDING_SECRET }), { flag: "wx", mode: 0o600 });
      await deploy(["exec", "wrangler", "deploy", "-c", "scripts/release/platform-bootstrap.wrangler.jsonc",
        "--secrets-file", file, "--tag", tag]);
    } finally { rmSync(directory, { recursive: true, force: true }); }
    const deployment = await request("GET", `${workerPath}/deployments?per_page=5`);
    const latest = deployment?.deployments?.slice().sort((a, b) => b.created_on.localeCompare(a.created_on))[0];
    const versionId = latest?.versions?.[0]?.version_id;
    if (latest?.versions?.length !== 1 || latest.versions[0].percentage !== 100 || !/^[a-f0-9-]{36}$/.test(versionId ?? ""))
      throw new Error("Platform bootstrap version was not independently confirmed");
    const version = await request("GET", `${workerPath}/versions/${versionId}`);
    if (version.annotations?.["workers/tag"] !== tag || !version.resources?.bindings?.some(binding => binding.name === "IW_ONBOARDING_SECRET" && binding.type === "secret_text"))
      throw new Error("Platform bootstrap provenance or shared sign-in binding was not confirmed");
    const exposure = await request("GET", `${workerPath}/subdomain`);
    const after = await request("GET", domainsPath);
    const afterHost = after.find(domain => domain.hostname === "platform.spineworkspace.com");
    if (exposure.enabled !== false || exposure.previews_enabled !== false ||
      after.some(domain => domain.service === "spineworkspace-platform") || JSON.stringify(afterHost) !== JSON.stringify(host))
      throw new Error("Platform bootstrap exposure changed; preserve the host and inspect before continuing");
    return { schema: "spineworkspace/platform-bootstrap/v1", sourceCommitSha: sha, runUrl, worker: "spineworkspace-platform",
      previousVersionId: null, bootstrapVersionId: versionId, customDomains: [], workersDev: false, previewUrls: false,
      applicationPublished: false, rollback: "Keep the inert Worker unrouted. Normal release restores this real version and Web host ownership." };
  }
  throw new Error("Platform Worker already exists; bootstrap refuses to overwrite it");
}
async function main() {
  const output = process.argv[2];
  if (!output) throw new Error("Bootstrap evidence output path is required");
  const sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const receipt = await bootstrapPlatform({ env: process.env, sha, request: cloudflareClient(), deploy: async args => {
    try { execFileSync("pnpm", args, { stdio: "ignore" }); }
    catch { throw new Error("Platform bootstrap upload failed; inspect the unrouted Worker before retrying"); }
  } });
  writeFileSync(output, JSON.stringify(receipt, null, 2) + "\n");
  console.log(JSON.stringify({ worker: receipt.worker, version: receipt.bootstrapVersionId, applicationPublished: false }));
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
