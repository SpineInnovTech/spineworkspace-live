#!/usr/bin/env node

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PUBLISH_PATTERNS = [
  /\bwrangler(?:@\d+(?:\.\d+){0,2})?\b[^\n]*\bdeploy\b/i,
  /\bvercel\b[^\n]*\b(?:deploy|promote|--prod)\b/i,
  /\bnetlify\b[^\n]*\bdeploy\b/i,
  /\bfirebase\b[^\n]*\bdeploy\b/i,
  /\b(?:release:deploy|deploy-platform\.sh|deploy-production\.sh|cloudflare-deploy[^\s]*\.sh)\b/i,
  /uses:\s*(?:cloudflare\/pages-action|actions\/deploy-pages|peaceiris\/actions-gh-pages|amondnet\/vercel-action|FirebaseExtended\/action-hosting-deploy)@/i,
  /uses:\s*\.\/\.github\/workflows\/[^\s#]*deploy[^\s#]*\.ya?ml/i,
];

const ON_KEY_PATTERN = /^(?:on|["']on["']):\s*(.*?)\s*$/;

export function hasPushTrigger(source) {
  const lines = source.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const match = lines[index].match(ON_KEY_PATTERN);
    if (!match) continue;

    if (match[1]) return /(?:^|[\s[{,])push(?:[\s}\],:]|$)/.test(match[1]);

    for (let child = index + 1; child < lines.length; child += 1) {
      const line = lines[child];
      if (/^\S/.test(line) && !/^\s*#/.test(line)) break;
      if (/^\s+push\s*:/.test(line)) return true;
    }
  }

  return false;
}

export function publishesDeployment(source) {
  const executableSource = source
    .split(/\r?\n/)
    .filter((line) => !/^\s*#/.test(line))
    .join("\n");
  return PUBLISH_PATTERNS.some((pattern) => pattern.test(executableSource));
}

export async function findDeploymentPolicyViolations(workflowsDirectory) {
  const workflowFiles = (await readdir(workflowsDirectory))
    .filter((file) => /\.ya?ml$/.test(file))
    .sort();
  const violations = [];

  for (const file of workflowFiles) {
    const source = await readFile(path.join(workflowsDirectory, file), "utf8");
    if (hasPushTrigger(source) && publishesDeployment(source)) violations.push(file);
  }

  return violations;
}

/** CORE_SERVICES, in order, from the canonical release lane. */
export function parseCoreServices(deployScriptSource) {
  const block = deployScriptSource.match(/^CORE_SERVICES=\(([\s\S]*?)^\)/m);
  if (!block) throw new Error("Could not parse CORE_SERVICES from deploy-platform.sh");
  return block[1]
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
}

/** Every `name = "..."` declared under [env.<environment>] in a wrangler.toml. */
export function parseEnvWorkerNames(wranglerSource, environment) {
  const names = [];
  let inTargetEnv = false;
  let table = "";
  for (const raw of wranglerSource.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("#")) continue;
    const header = line.match(/^\[\[?([^\]]+)\]\]?$/);
    if (header) {
      table = header[1];
      inTargetEnv = table === `env.${environment}`;
      continue;
    }
    if (!inTargetEnv) continue;
    const name = line.match(/^name\s*=\s*"([^"]*)"/);
    if (name) names.push(name[1]);
  }
  return names;
}

/** The literal worker ids the cleanup workflow refuses to delete. */
export function parseCleanupKeepSet(workflowSource) {
  const keep = new Set();
  const assignments = workflowSource.matchAll(/KEEP="((?:[^"\\]|\\[\s\S])*)"/g);
  for (const [, value] of assignments) {
    for (const token of value.replace(/\\\s*\n\s*/g, " ").split(/\s+/)) {
      if (token && token !== "$KEEP") keep.add(token);
    }
  }
  return keep;
}

/**
 * The cleanup workflow deletes every Worker outside its keep set. Any Worker the
 * canonical release lane publishes but the keep set omits would be destroyed on
 * the next cleanup run — including the test surface the release procedure needs.
 */
export async function findCleanupKeepSetGaps(repositoryRoot) {
  const workflow = path.join(repositoryRoot, ".github", "workflows", "cleanup-workers.yml");
  const keep = parseCleanupKeepSet(await readFile(workflow, "utf8"));
  const coreServices = parseCoreServices(
    await readFile(path.join(repositoryRoot, "scripts", "release", "deploy-platform.sh"), "utf8")
  );

  const gaps = [];
  for (const service of coreServices) {
    const config = await readFile(
      path.join(repositoryRoot, "services", service, "wrangler.toml"),
      "utf8"
    );
    for (const environment of ["test", "prod"]) {
      const [workerName] = parseEnvWorkerNames(config, environment);
      if (!workerName) continue;
      if (!keep.has(workerName)) gaps.push({ service, environment, workerName });
    }
  }
  return gaps;
}

async function main() {
  const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const workflowsDirectory = path.join(repositoryRoot, ".github", "workflows");
  const violations = await findDeploymentPolicyViolations(workflowsDirectory);

  if (violations.length > 0) {
    console.error("Deployment policy violation: publishing workflows must never run on push.");
    for (const file of violations) console.error(`- .github/workflows/${file}`);
    console.error("Use workflow_dispatch with protected environments and explicit confirmation.");
    process.exitCode = 1;
    return;
  }

  const gaps = await findCleanupKeepSetGaps(repositoryRoot);
  if (gaps.length > 0) {
    console.error(
      "Cleanup policy violation: cleanup-workers.yml would delete release-lane Workers."
    );
    for (const gap of gaps) {
      console.error(`- ${gap.workerName} (services/${gap.service}, env.${gap.environment})`);
    }
    console.error("Add every CORE_SERVICES env.test/env.prod worker name to the KEEP set.");
    process.exitCode = 1;
    return;
  }

  console.log(
    "Deployment policy passed: no publishing workflow runs on push, and the cleanup keep set covers the release lane."
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
