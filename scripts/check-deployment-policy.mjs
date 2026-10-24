#!/usr/bin/env node

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PUBLISH_PATTERNS = [
  /\bopennextjs-cloudflare\b[^\n]*\bdeploy\b/i,
  /\bscripts\/circleci\/publish-(?:surface|target)\.sh\b/i,
  /\bwrangler(?:@\d+(?:\.\d+){0,2})?\b[^\n]*\bdeploy\b/i,
  /\bvercel\b[^\n]*\b(?:deploy|promote|--prod)\b/i,
  /\bnetlify\b[^\n]*\bdeploy\b/i,
  /\bfirebase\b[^\n]*\bdeploy\b/i,
  /\b(?:release:deploy|deploy-platform\.sh|deploy-production\.sh|cloudflare-deploy[^\s]*\.sh)\b/i,
  /\baws\s+ecs\s+update-service\b/i,
  /\bdocker\s+push\b/i,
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

  console.log("Deployment policy passed: no publishing workflow runs on push.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
