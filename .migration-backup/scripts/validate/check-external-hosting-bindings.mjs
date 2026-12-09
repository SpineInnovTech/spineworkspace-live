#!/usr/bin/env node
/**
 * Enforces the hosting split:
 * - The root Vercel project deploys automatically from dev and main only.
 * - Netlify and a second GitHub Actions Vercel publisher stay forbidden.
 * - Cloudflare Workers remain the backend publish path.
 */

import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const FORBIDDEN_PATHS = ["netlify.toml"];

const FORBIDDEN_WORKFLOW_PATTERNS = [
  /\bnetlify\s+deploy\b/i,
  /\bvercel\s+(?:deploy|promote)\b/i,
  /uses:\s*amondnet\/vercel-action@/i,
  /uses:\s*netlify\/actions\/cli@/i,
];

export async function checkExternalHostingBindings(root = repositoryRoot) {
  const violations = [];

  for (const relative of FORBIDDEN_PATHS) {
    const absolute = path.join(root, relative);
    try {
      await stat(absolute);
      violations.push(`Forbidden file present: ${relative} (disconnect Netlify in GitHub/Vercel settings; do not keep repo hooks)`);
    } catch {
      // absent — good
    }
  }

  const vercelJsonPath = path.join(root, "vercel.json");
  try {
    const raw = await readFile(vercelJsonPath, "utf8");
    const parsed = JSON.parse(raw);
    const branches = parsed?.git?.deploymentEnabled;
    if (!branches || typeof branches !== "object" || Array.isArray(branches) ||
        Object.keys(branches).length !== 3 || branches["**"] !== false || branches.main !== true || branches.dev !== true) {
      violations.push(
        'vercel.json must set git.deploymentEnabled to { "**": false, "main": true, "dev": true } for dev/main-only automatic Git deployments'
      );
    }
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      violations.push("Missing vercel.json with dev/main-only git.deploymentEnabled rules");
    } else {
      violations.push(`vercel.json is unreadable or invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  const workflowsDir = path.join(root, ".github", "workflows");
  let workflowFiles = [];
  try {
    const { readdir } = await import("node:fs/promises");
    workflowFiles = (await readdir(workflowsDir)).filter((f) => /\.ya?ml$/.test(f));
  } catch {
    violations.push(".github/workflows is missing");
    return violations;
  }

  for (const file of workflowFiles) {
    const source = await readFile(path.join(workflowsDir, file), "utf8");
    const executable = source
      .split(/\r?\n/)
      .filter((line) => !/^\s*#/.test(line))
      .join("\n");
    for (const pattern of FORBIDDEN_WORKFLOW_PATTERNS) {
      if (pattern.test(executable)) {
        violations.push(`.github/workflows/${file} references forbidden Netlify/Vercel deploy automation`);
      }
    }
  }

  return violations;
}

async function main() {
  const violations = await checkExternalHostingBindings();
  if (violations.length > 0) {
    console.error("External hosting binding policy failed:");
    for (const item of violations) console.error(`- ${item}`);
    console.error(
      "\nSee docs/operations/vercel-services.md. Netlify stays disconnected."
    );
    process.exitCode = 1;
    return;
  }
  console.log("External hosting binding policy passed: Git deploys the root Vercel project from dev and main only; Netlify stays disconnected.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
