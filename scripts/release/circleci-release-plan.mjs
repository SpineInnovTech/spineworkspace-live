#!/usr/bin/env node
// Release selection is based on the *last successful production release*, not
// on the preceding day's commit. An unpromoted failed release stays queued.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

export const SERVICES = [
  "pipeline", "connector", "mcp-connector", "loader", "connector-sync", "knowledge",
  "continuity", "intelligence", "iw-agent-runtime", "hermes", "workflow",
  "mcp-pool", "context-fetch", "gateway", "marketing", "web",
];

export const SERVICE_DEPENDENT_MAP = {
  admin: "gateway",
  billing: "gateway",
  tenants: "gateway",
  normalizer: "pipeline",
  context: "context-fetch",
  "task-management": "workflow",
  "twin-orchestrator": "intelligence",
  "twin-local": "intelligence",
  "schema-ai": "intelligence",
  "webhook-ingress": "mcp-connector",
  "provider-management-mcp": "mcp-pool",
  "integration-management-mcp": "mcp-pool",
  "ai-provider-mcp": "mcp-pool",
  "deployment-mcp": "mcp-pool",
};

export const FOUNDATIONAL_FABRIC_SERVICES = new Set([
  "spine", "projection", "signals", "one-access", "govern", "capability",
]);

export const INTERNAL_SERVICES = new Set([
  "conformance", "folder-watcher", "huggingface-inference",
  "marketplace-installation", "session-logs", "store", "telemetry",
  "workbench", "agent-registry", "core-engine",
]);

const CONSERVATIVE_SHARED_PREFIXES = ["packages/", "config/", "scripts/", ".circleci/"];
const CONSERVATIVE_SHARED_FILES = new Set([
  "package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml", "turbo.json",
  ".npmrc", ".node-version",
]);

export function selectTargets(changedPaths) {
  const paths = [...new Set(changedPaths.map((name) => name.trim()).filter(Boolean))];
  const shared = paths.some((name) => {
    if (
      CONSERVATIVE_SHARED_FILES.has(name) ||
      CONSERVATIVE_SHARED_PREFIXES.some((prefix) => name.startsWith(prefix))
    ) {
      return true;
    }
    const match = name.match(/^services\/([^/]+)\//);
    return match && FOUNDATIONAL_FABRIC_SERVICES.has(match[1]);
  });

  const unmapped = paths.filter((name) => {
    const match = name.match(/^services\/([^/]+)\//);
    if (!match) return false;
    const svc = match[1];
    return (
      !SERVICES.includes(svc) &&
      !(svc in SERVICE_DEPENDENT_MAP) &&
      !FOUNDATIONAL_FABRIC_SERVICES.has(svc) &&
      !INTERNAL_SERVICES.has(svc)
    );
  });

  // Unknown changed backend services must not silently disappear from a release.
  if (unmapped.length) {
    throw new Error(`Unmapped service changes require release-inventory review: ${unmapped.join(", ")}`);
  }

  if (shared) return [...SERVICES];

  const targets = new Set();
  for (const name of paths) {
    if (name.startsWith("apps/web/")) {
      targets.add("web");
      continue;
    }
    if (name.startsWith("apps/marketing/")) {
      targets.add("marketing");
      continue;
    }
    const match = name.match(/^services\/([^/]+)\//);
    if (match) {
      const svc = match[1];
      if (SERVICES.includes(svc)) {
        targets.add(svc);
      } else if (svc in SERVICE_DEPENDENT_MAP) {
        targets.add(SERVICE_DEPENDENT_MAP[svc]);
      }
    }
  }

  return SERVICES.filter((s) => targets.has(s));
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

export function requireCommitSha(sha) {
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error("Expected immutable, full commit SHA");
  return sha;
}

function latestProductionTag() {
  // UTC timestamps in immutable tag names make lexical descending order stable.
  const tags = git("tag", "--list", "spine-prod-*", "--sort=-refname").split("\n").filter(Boolean);
  if (!tags.length) {
    throw new Error("Missing production baseline tag. Bootstrap an approved tag matching LIVE production before enabling the schedule.");
  }
  return tags[0];
}

function main() {
  const outputIndex = process.argv.indexOf("--output");
  const output = outputIndex >= 0 ? process.argv[outputIndex + 1] : "release-plan.json";
  if (!output) throw new Error("--output requires a file path");
  const mode = process.env.RELEASE_MODE || "daily";
  const sha = requireCommitSha(git("rev-parse", "HEAD"));
  const branch = process.env.CIRCLE_BRANCH || git("branch", "--show-current");
  if (branch !== "main") throw new Error(`Production release requires main; got ${branch}`);
  if (process.env.CIRCLE_SHA1 && sha !== requireCommitSha(process.env.CIRCLE_SHA1)) {
    throw new Error("CircleCI pipeline SHA differs from checked-out HEAD");
  }

  let baseline = null;
  let tag = null;
  let files = [];
  let targets;
  if (mode === "hotfix") {
    const target = process.env.RELEASE_SERVICE || "";
    if (!SERVICES.includes(target)) throw new Error(`Unsupported hotfix service: ${target}`);
    if (!process.env.RELEASE_REASON?.trim()) throw new Error("Hotfix requires an incident/change reason");
    targets = [target];
  } else if (mode === "daily") {
    tag = latestProductionTag();
    baseline = requireCommitSha(git("rev-list", "-n", "1", tag));
    git("merge-base", "--is-ancestor", baseline, sha);
    files = git("diff", "--name-only", "--diff-filter=ACMRTUXB", `${baseline}..${sha}`).split("\n").filter(Boolean);
    targets = selectTargets(files);
  } else {
    throw new Error(`Unsupported release mode: ${mode}`);
  }

  const plan = {
    schema: "spineworkspace/release-plan/v1", mode, sha, baseline, baselineTag: tag,
    services: targets, changedFileCount: files.length,
    createdAt: new Date().toISOString(),
  };
  writeFileSync(output, `${JSON.stringify(plan, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify(plan)}\n`);
}

if (process.argv[1]?.endsWith("circleci-release-plan.mjs")) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
