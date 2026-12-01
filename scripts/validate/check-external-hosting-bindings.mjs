#!/usr/bin/env node
/**
 * Enforces the hosting split:
 * - Netlify: deployable-aligned netlify.toml (admin; estate unified when present) — ADR-2026-12-02-01.
 * - Vercel Git auto-deploy off when Netlify estate configs are present.
 * - Root `netlify.toml` stays forbidden (single accidental whole-repo site).
 * - Netlify and a second GitHub Actions Vercel publisher stay forbidden in workflows.
 * - Cloudflare Workers remain the backend publish path.
 */

import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const NETLIFY_ESTATE_SENTINEL = path.join("apps", "admin", "netlify.toml");

/** Split Netlify configs for surfaces that must publish inside one estate worker (ADR-2026-12-02-01). */
const FORBIDDEN_SPLIT_ESTATE_NETLIFY = [
  path.join("apps", "marketing", "netlify.toml"),
  path.join("apps", "platform", "netlify.toml"),
  path.join("apps", "agentic-home", "netlify.toml"),
  path.join("apps", "docs", "netlify.toml"),
];

const FORBIDDEN_WORKFLOW_PATTERNS = [
  /\bnetlify\s+deploy\b/i,
  /\bvercel\s+(?:deploy|promote)\b/i,
  /uses:\s*amondnet\/vercel-action@/i,
  /uses:\s*netlify\/actions\/cli@/i,
];

const VERCEL_DEV_MAIN_ONLY = { "**": false, main: true, dev: true };

const VERCEL_GIT_DISABLED = { "**": false, main: false, dev: false };

function deploymentPolicyMatches(actual, expected) {
  if (!actual || typeof actual !== "object" || Array.isArray(actual)) return false;
  const keys = Object.keys(expected);
  if (Object.keys(actual).length !== keys.length) return false;
  return keys.every((key) => actual[key] === expected[key]);
}

async function fileExists(absolute) {
  try {
    await stat(absolute);
    return true;
  } catch {
    return false;
  }
}

export async function checkExternalHostingBindings(root = repositoryRoot) {
  const violations = [];

  if (await fileExists(path.join(root, "netlify.toml"))) {
    violations.push(
      "Forbidden file present: netlify.toml at repository root (use deployable apps/*/netlify.toml; see docs/operations/netlify-frontend-estate.md)"
    );
  }

  for (const relative of FORBIDDEN_SPLIT_ESTATE_NETLIFY) {
    if (await fileExists(path.join(root, relative))) {
      violations.push(
        `Forbidden split-estate Netlify config: ${relative} (one deployable for marketing/platform/agentic-home/docs per ADR-2026-12-02-01)`
      );
    }
  }

  const netlifyEstate = await fileExists(path.join(root, NETLIFY_ESTATE_SENTINEL));

  const vercelJsonPath = path.join(root, "vercel.json");
  try {
    const raw = await readFile(vercelJsonPath, "utf8");
    const parsed = JSON.parse(raw);
    const branches = parsed?.git?.deploymentEnabled;

    if (netlifyEstate) {
      if (!deploymentPolicyMatches(branches, VERCEL_GIT_DISABLED)) {
        violations.push(
          'With Netlify estate configs, vercel.json must set git.deploymentEnabled to { "**": false, "main": false, "dev": false }'
        );
      }
    } else if (!deploymentPolicyMatches(branches, VERCEL_DEV_MAIN_ONLY)) {
      violations.push(
        'vercel.json must set git.deploymentEnabled to { "**": false, "main": true, "dev": true } for dev/main-only automatic Git deployments (or adopt Netlify per ADR-2026-12-01-02)'
      );
    }
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      violations.push("Missing vercel.json with git.deploymentEnabled rules");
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
    console.error("\nSee docs/operations/netlify-frontend-estate.md and docs/operations/vercel-services.md.");
    process.exitCode = 1;
    return;
  }
  const netlifyEstate = await fileExists(path.join(repositoryRoot, NETLIFY_ESTATE_SENTINEL));
  if (netlifyEstate) {
    console.log(
      "External hosting binding policy passed: Vercel Git disabled; Netlify estate configs present; no forbidden workflow publishers."
    );
  } else {
    console.log(
      "External hosting binding policy passed: Git deploys the root Vercel project from dev and main only; root Netlify config absent."
    );
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}