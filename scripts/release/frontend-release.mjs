#!/usr/bin/env node
/** The manual GitHub frontend workflow stages an immutable build, fences stale writers, then activates it. */
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import {
  readFileSync,
  readdirSync,
  statSync,
  realpathSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const SHA = /^[a-f0-9]{40}$/;
const VERSION = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
export const WORKFLOW = "Release Frontend Workers Manually";
const fail = (message) => {
  throw new Error(message);
};
export function requireSha(value, label = "source SHA") {
  if (!SHA.test(value ?? "")) fail(`Invalid immutable ${label}`);
  return value;
}
export function requireVersion(value, label = "Worker version") {
  if (!VERSION.test(value ?? "")) fail(`Invalid ${label}`);
  return value;
}
export function assertPublisher(env) {
  if (
    env.GITHUB_ACTIONS !== "true" ||
    env.GITHUB_EVENT_NAME !== "workflow_dispatch" ||
    env.GITHUB_WORKFLOW !== WORKFLOW ||
    env.GITHUB_REPOSITORY !== "SpineInnovTech/spineworkspace-live" ||
    env.GITHUB_REF !== "refs/heads/main"
  ) {
    fail(
      "Production frontend activation belongs to the manual GitHub frontend workflow on main; other entrypoints validate only."
    );
  }
  requireSha(env.GITHUB_SHA);
  if (env.FRONTEND_RELEASE_SHA !== env.GITHUB_SHA)
    fail("Release SHA differs from the immutable workflow SHA");
}
export function frontendConfig(root, target) {
  if (!["web", "marketing"].includes(target)) fail("Frontend target must be web or marketing");
  const configPath = path.join(root, "apps", target, "wrangler.jsonc");
  const source = readFileSync(configPath, "utf8");
  const parsed = ts.parseConfigFileTextToJson(configPath, source);
  if (parsed.error || !parsed.config?.env?.prod?.name)
    fail("Missing explicit frontend production Worker configuration");
  return {
    target,
    worker: parsed.config.env.prod.name,
    configPath,
    configHash: createHash("sha256").update(source).digest("hex"),
    account: parsed.config.account_id,
  };
}
export function artifactHash(root, target) {
  const base = realpathSync(path.join(root, "apps", target, ".open-next"));
  const hash = createHash("sha256");
  let files = 0;
  const visit = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name)
    )) {
      const file = path.join(directory, entry.name);
      const resolved = realpathSync(file);
      if (resolved !== base && !resolved.startsWith(base + path.sep))
        fail("OpenNext artifact references a file outside its build directory");
      if (entry.isDirectory()) visit(file);
      else if (entry.isSymbolicLink() && statSync(file).isDirectory()) {
        // OpenNext preserves internal pnpm directory links. Hash their target;
        // the real directory is visited separately, without following cycles.
        hash.update(path.relative(base, file));
        hash.update("\0link:");
        hash.update(path.relative(base, resolved));
        hash.update("\0");
        files++;
      } else if (statSync(file).isFile()) {
        hash.update(path.relative(base, file).split(path.sep).join("/"));
        hash.update("\0");
        hash.update(readFileSync(file));
        hash.update("\0");
        files++;
      } else fail("Unsupported OpenNext artifact entry");
    }
  };
  if (!statSync(path.join(base, "worker.js")).isFile()) fail("Missing built frontend Worker");
  visit(base);
  return { sha256: hash.digest("hex"), files };
}
export function currentVersion(response) {
  const deployments = response?.deployments;
  if (!Array.isArray(deployments) || !deployments.length) fail("No active frontend deployment");
  const latest = [...deployments].sort((a, b) => b.created_on.localeCompare(a.created_on))[0];
  if (latest.versions?.length !== 1 || latest.versions[0].percentage !== 100)
    fail("Expected one active 100% frontend version");
  return requireVersion(latest.versions[0].version_id);
}
export function versionSource(version) {
  return requireSha(
    version?.annotations?.["workers/commit_sha"] || version?.annotations?.["workers/tag"],
    "active version source SHA"
  );
}
export function defaultGit(root) {
  return (...args) =>
    execFileSync("git", args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
}
export function validateSource(git, sha) {
  if (git("rev-parse", "HEAD") !== sha) fail("Checked-out source differs from release SHA");
  if (git("status", "--porcelain", "--untracked-files=normal"))
    fail("Frontend source tree is dirty; build a committed revision");
  git("merge-base", "--is-ancestor", sha, "origin/main");
}
export function cloudflareClient(env) {
  const account = env.CLOUDFLARE_ACCOUNT_ID;
  if (!/^[a-f0-9]{32}$/.test(account ?? "") || !env.CLOUDFLARE_API_TOKEN)
    fail("Missing scoped Cloudflare frontend authorization");
  return async (method, suffix, body) => {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${account}/workers/scripts/${suffix}`,
      {
        method,
        headers: {
          Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(60000),
      }
    );
    const value = await response.json();
    if (!response.ok || value.success !== true)
      fail(`Cloudflare ${method} failed (HTTP ${response.status})`);
    return value.result;
  };
}
function writeReceipt(output, receipt) {
  mkdirSync(path.dirname(output), { recursive: true });
  writeFileSync(output, JSON.stringify(receipt, null, 2) + "\n", { mode: 0o600 });
}
export function uploadVersion({ root, target, sha, fingerprint, output, env }) {
  const trace = path.join(path.dirname(output), "wrangler-version-upload.jsonl");
  writeFileSync(trace, "", { mode: 0o600 });
  const result = spawnSync(
    "pnpm",
    [
      "--filter",
      `@spineworkspace/${target}`,
      "exec",
      "opennextjs-cloudflare",
      "upload",
      "--env",
      "prod",
      "--tag",
      sha,
      "--message",
      `source=${sha} artifact=${fingerprint.sha256}`,
    ],
    {
      cwd: root,
      env: { ...env, WRANGLER_OUTPUT_FILE_PATH: trace },
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }
  );
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error || result.status !== 0) fail("Inactive frontend version upload failed");
  const entries = readFileSync(trace, "utf8").split(/\r?\n/).filter(Boolean).map(JSON.parse);
  const uploaded = entries.filter((item) => item.type === "version-upload").at(-1);
  if (!uploaded || uploaded.wrangler_environment !== "prod")
    fail("Missing structured production upload receipt");
  return { id: requireVersion(uploaded.version_id), worker: uploaded.worker_name };
}
export async function inspectFrontend({
  root,
  target,
  env = process.env,
  request = cloudflareClient(env),
}) {
  const config = frontendConfig(root, target);
  if (config.account && config.account !== env.CLOUDFLARE_ACCOUNT_ID)
    fail("Cloudflare account differs from Wrangler");
  const activeVersion = currentVersion(await request("GET", `${config.worker}/deployments`));
  const activeSourceSha = versionSource(
    await request("GET", `${config.worker}/versions/${activeVersion}`)
  );
  return { status: "read-only", worker: config.worker, activeVersion, activeSourceSha };
}
export async function releaseFrontend({
  root,
  target,
  env = process.env,
  request = cloudflareClient(env),
  git = defaultGit(root),
  upload = uploadVersion,
  output,
  now = () => new Date().toISOString(),
}) {
  assertPublisher(env);
  const sha = requireSha(env.FRONTEND_RELEASE_SHA),
    expected = requireVersion(
      env.FRONTEND_EXPECTED_ACTIVE_VERSION,
      "expected active Worker version"
    );
  const config = frontendConfig(root, target);
  if (config.account && config.account !== env.CLOUDFLARE_ACCOUNT_ID)
    fail("Cloudflare account differs from the selected Wrangler configuration");
  validateSource(git, sha);
  const previous = currentVersion(await request("GET", `${config.worker}/deployments`));
  if (previous !== expected)
    fail("Stale release: active Worker version differs from the approved expected version");
  const prior = await request("GET", `${config.worker}/versions/${previous}`),
    priorSource = versionSource(prior);
  git("merge-base", "--is-ancestor", priorSource, sha);
  const fingerprint = artifactHash(root, target);
  const receipt = {
    schema: "spineworkspace/frontend-release/v1",
    target,
    worker: config.worker,
    sourceSha: sha,
    artifact: fingerprint,
    configHash: config.configHash,
    previousVersion: previous,
    previousSourceSha: priorSource,
    runId: env.GITHUB_RUN_ID,
    preparedAt: now(),
    status: "prepared",
  };
  writeReceipt(output, receipt);
  const uploaded = await upload({ root, target, sha, fingerprint, output, env });
  if (uploaded.worker !== config.worker)
    fail("Uploaded version belongs to a different frontend Worker");
  receipt.versionId = requireVersion(uploaded.id);
  receipt.status = "uploaded";
  writeReceipt(output, receipt);
  const version = await request("GET", `${config.worker}/versions/${receipt.versionId}`);
  if (
    versionSource(version) !== sha ||
    !version.annotations?.["workers/message"]?.includes(`artifact=${fingerprint.sha256}`)
  )
    fail("Uploaded frontend version does not match the validated source and artifact");
  validateSource(git, sha);
  if (
    artifactHash(root, target).sha256 !== fingerprint.sha256 ||
    frontendConfig(root, target).configHash !== config.configHash
  )
    fail("Validated frontend artifact/config changed after preparation");
  // All checks are read-only. Re-read immediately before activation; normal production writers share one workflow concurrency group.
  if (currentVersion(await request("GET", `${config.worker}/deployments`)) !== previous)
    fail("Concurrent frontend deployment detected; staged version remains inactive");
  const deployment = await request("POST", `${config.worker}/deployments`, {
    strategy: "percentage",
    versions: [{ version_id: receipt.versionId, percentage: 100 }],
    annotations: {
      "workers/message": `Publish ${sha}; artifact=${fingerprint.sha256}; rollback=${previous}`,
    },
  });
  receipt.deploymentId = deployment.id;
  receipt.activatedAt = now();
  receipt.status = "activated";
  writeReceipt(output, receipt);
  if (currentVersion(await request("GET", `${config.worker}/deployments`)) !== receipt.versionId)
    fail("Frontend activation could not be verified; retain the receipt for explicit rollback");
  receipt.status = "verified";
  writeReceipt(output, receipt);
  return receipt;
}
export async function rollbackFrontend({
  root,
  target,
  env = process.env,
  request = cloudflareClient(env),
  git = defaultGit(root),
  receipt,
  output,
  now = () => new Date().toISOString(),
}) {
  assertPublisher(env);
  validateSource(git, requireSha(env.FRONTEND_RELEASE_SHA));
  const config = frontendConfig(root, target),
    expected = requireVersion(
      env.FRONTEND_EXPECTED_ACTIVE_VERSION,
      "expected active Worker version"
    );
  if (config.account && config.account !== env.CLOUDFLARE_ACCOUNT_ID)
    fail("Cloudflare account differs from Wrangler");
  if (
    receipt.schema !== "spineworkspace/frontend-release/v1" ||
    receipt.worker !== config.worker ||
    receipt.target !== target ||
    !["activated", "verified"].includes(receipt.status)
  )
    fail("Rollback requires a recorded release receipt for this Worker");
  if (
    receipt.versionId !== expected ||
    currentVersion(await request("GET", `${config.worker}/deployments`)) !== expected
  )
    fail("Rollback refused: another frontend version is active");
  requireSha(receipt.sourceSha);
  const active = await request("GET", `${config.worker}/versions/${expected}`);
  if (
    versionSource(active) !== receipt.sourceSha ||
    !/^[a-f0-9]{64}$/.test(receipt.artifact?.sha256 ?? "") ||
    !active.annotations?.["workers/message"]?.includes(`artifact=${receipt.artifact.sha256}`)
  )
    fail("Rollback receipt does not match the active immutable source/artifact");
  requireVersion(receipt.previousVersion);
  requireSha(receipt.previousSourceSha);
  if (
    versionSource(await request("GET", `${config.worker}/versions/${receipt.previousVersion}`)) !==
    receipt.previousSourceSha
  )
    fail("Recorded rollback source differs from the immutable Worker version");
  if (currentVersion(await request("GET", `${config.worker}/deployments`)) !== expected)
    fail("Concurrent deployment detected before rollback");
  const deployment = await request("POST", `${config.worker}/deployments`, {
    strategy: "percentage",
    versions: [{ version_id: receipt.previousVersion, percentage: 100 }],
    annotations: {
      "workers/message": `Explicit rollback of ${receipt.versionId} to recorded source ${receipt.previousSourceSha}`,
    },
  });
  const result = {
    ...receipt,
    status: "rollback-activated",
    rollbackDeploymentId: deployment.id,
    rolledBackAt: now(),
  };
  writeReceipt(output, result);
  if (
    currentVersion(await request("GET", `${config.worker}/deployments`)) !== receipt.previousVersion
  )
    fail("Rollback activation could not be verified");
  result.status = "rolled-back";
  writeReceipt(output, result);
  return result;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  const target = process.argv[3],
    output = process.env.FRONTEND_RELEASE_RECEIPT || `/tmp/frontend-release/${target}/receipt.json`;
  try {
    const result =
      process.argv[2] === "rollback"
        ? await rollbackFrontend({
            root,
            target,
            output,
            receipt: JSON.parse(readFileSync(process.env.FRONTEND_ROLLBACK_RECEIPT, "utf8")),
          })
        : process.argv[2] === "release"
          ? await releaseFrontend({ root, target, output })
          : process.argv[2] === "inspect"
            ? await inspectFrontend({ root, target })
            : fail("Use frontend-release.mjs inspect|release|rollback web|marketing");
    console.log(
      JSON.stringify(
        process.argv[2] === "inspect"
          ? result
          : {
              status: result.status,
              worker: result.worker,
              sourceSha: result.sourceSha,
              receipt: output,
            }
      )
    );
  } catch (error) {
    console.error(`Frontend release blocked: ${error.message}`);
    process.exitCode = 1;
  }
}
