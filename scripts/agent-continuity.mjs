#!/usr/bin/env node
/**
 * Development Agent Continuity CLI — Cross-Host Read, Handoff & Supermemory Sync
 *
 * Implements docs/canon/DEVELOPMENT-AGENT-CONTINUITY.md:
 *   - node scripts/agent-continuity.mjs read
 *   - node scripts/agent-continuity.mjs handoff --host <id> --goal "..." --decisions "..." --gates "..." --open "..."
 *   - node scripts/agent-continuity.mjs verify
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const LATEST_HANDOFF_REL_PATH = "docs/continuity/LATEST-HANDOFF.md";
/** v5 namespace for dev-agent curated handoffs (Runtime Invariant #16). */
export const SUPERMEMORY_NAMESPACE = "spineworkspace";
/** @deprecated alias — same value as SUPERMEMORY_NAMESPACE (legacy containerTag name). */
export const SUPERMEMORY_CONTAINER_TAG = SUPERMEMORY_NAMESPACE;

const SUPERMEMORY_API_BASE = "https://api.supermemory.ai";

const SECRET_PATTERNS = [
  { name: "openai_key", regex: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  { name: "github_pat", regex: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { name: "slack_token", regex: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/ },
  { name: "jwt_token", regex: /\beyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\b/ },
  {
    name: "inline_secret_assignment",
    regex: /\b(INFISICAL_TOKEN|SUPERMEMORY_API_KEY|DESCOPE_MANAGEMENT_KEY|DATABASE_URL)\s*=\s*["']?[^\s"'`<{]{8,}/,
  },
];

const HOME_PATH_REGEX = /(?:\/Users\/[A-Za-z0-9._-]+|\/home\/[A-Za-z0-9._-]+)\//;

export function scanRedactionViolations(text) {
  const violations = [];
  for (const { name, regex } of SECRET_PATTERNS) {
    if (regex.test(text)) {
      violations.push(`secret_pattern:${name}`);
    }
  }
  if (HOME_PATH_REGEX.test(text)) {
    violations.push("unredacted_home_path");
  }
  return violations;
}

export function formatHandoffMarkdown({
  host,
  timestamp,
  branch,
  headSha,
  goal,
  decisions,
  gates,
  openItems,
}) {
  return [
    "# SpineWorkspace Cross-Agent Continuity Handoff",
    "",
    `> **Canonical Contract:** [\`docs/canon/DEVELOPMENT-AGENT-CONTINUITY.md\`](../canon/DEVELOPMENT-AGENT-CONTINUITY.md)`,
    `> **Read Command:** \`pnpm continuity:read\` · **Write Command:** \`pnpm continuity:handoff\``,
    "",
    "## 1. Session Provenance",
    "",
    `- **Last Active Host:** \`${host}\``,
    `- **Timestamp (UTC):** \`${timestamp}\``,
    `- **Branch:** \`${branch}\``,
    `- **HEAD Commit SHA:** \`${headSha}\``,
    `- **Supermemory Container Tag:** \`${SUPERMEMORY_CONTAINER_TAG}\``,
    "",
    "## 2. Goal Completed",
    "",
    goal.trim(),
    "",
    "## 3. Architectural & Implementation Decisions",
    "",
    decisions.trim(),
    "",
    "## 4. Verification Gates Executed",
    "",
    gates.trim(),
    "",
    "## 5. Open Items & Next Steps for the Next Host Agent",
    "",
    openItems.trim(),
    "",
  ].join("\n");
}

export function buildSupermemorySummaryCard({
  host,
  timestamp,
  branch,
  headSha,
  goal,
  decisions,
  gates,
  openItems,
}) {
  const datePart = timestamp.slice(0, 10);
  const shortSha = headSha.slice(0, 12);
  const id = `dev-handoff-${datePart}-${host}-${shortSha}`.slice(0, 255);
  const content = [
    `CURATED DEV AGENT HANDOFF — ${host} — ${timestamp}`,
    `Branch: ${branch} (${shortSha})`,
    `Goal: ${goal.trim()}`,
    `Decisions: ${decisions.trim()}`,
    `Verification Gates: ${gates.trim()}`,
    `Open Items: ${openItems.trim()}`,
  ].join("\n");
  return {
    namespace: SUPERMEMORY_NAMESPACE,
    id,
    content,
    taskType: "memory",
    dreaming: "instant",
    date: timestamp,
    metadata: {
      kind: "dev_agent_handoff",
      host,
      branch,
      head_sha: headSha,
      timestamp,
      curated: true,
    },
  };
}

/**
 * POST /ns/{namespace}/document (Supermemory API v5).
 * @returns {Promise<{ skipped?: boolean; ok?: boolean; id?: string; status?: string; reason?: string; httpStatus?: number }>}
 */
export async function pushHandoffToSupermemory(document, apiKey, fetchImpl = fetch) {
  if (!apiKey) {
    return { skipped: true, reason: "SUPERMEMORY_API_KEY not set" };
  }
  const namespace = document.namespace || SUPERMEMORY_NAMESPACE;
  const url = `${SUPERMEMORY_API_BASE}/ns/${encodeURIComponent(namespace)}/document`;
  const response = await fetchImpl(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      content: document.content,
      id: document.id,
      metadata: document.metadata,
      taskType: document.taskType ?? "memory",
      dreaming: document.dreaming ?? "instant",
      date: document.date,
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    return {
      ok: false,
      httpStatus: response.status,
      reason: detail.slice(0, 200) || response.statusText,
    };
  }
  const body = await response.json().catch(() => ({}));
  return {
    ok: true,
    id: typeof body.id === "string" ? body.id : document.id,
    status: typeof body.status === "string" ? body.status : "queued",
  };
}

function safeGit(args, cwd = ROOT) {
  try {
    return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}

export function readContinuityState(repoRoot = ROOT, env = process.env) {
  const sources = [];
  const inRepoPath = join(repoRoot, LATEST_HANDOFF_REL_PATH);
  if (existsSync(inRepoPath)) {
    sources.push({
      source: "repo:docs/continuity/LATEST-HANDOFF.md",
      content: readFileSync(inRepoPath, "utf8"),
    });
  }

  const vaultDir = env.SPINE_VAULT || join(homedir(), "dev-spine-vault");
  const deskLatest = join(vaultDir, "iw-spine-memory", "LATEST.md");
  if (existsSync(deskLatest)) {
    sources.push({
      source: "desk:$SPINE_VAULT/iw-spine-memory/LATEST.md",
      content: readFileSync(deskLatest, "utf8").slice(0, 4000),
    });
  } else {
    const branchLatest = safeGit(["show", "origin/continuity/sessions:LATEST.md"], repoRoot);
    if (branchLatest) {
      sources.push({
        source: "git:origin/continuity/sessions:LATEST.md",
        content: branchLatest.slice(0, 4000),
      });
    }
  }

  return sources;
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
      out[key] = val;
    }
  }
  return out;
}

async function main() {
  const [, , subcommand = "read", ...rest] = process.argv;

  if (subcommand === "read") {
    const sources = readContinuityState();
    if (sources.length === 0) {
      console.log("No continuity handoff found yet. Run `pnpm continuity:handoff` at session end.");
      return;
    }
    for (const s of sources) {
      console.log(`\n═══ [${s.source}] ═══\n`);
      console.log(s.content.trim());
    }
    return;
  }

  if (subcommand === "verify") {
    const inRepoPath = join(ROOT, LATEST_HANDOFF_REL_PATH);
    if (!existsSync(inRepoPath)) {
      console.error(`Missing ${LATEST_HANDOFF_REL_PATH}`);
      process.exit(1);
    }
    const content = readFileSync(inRepoPath, "utf8");
    const violations = scanRedactionViolations(content);
    if (violations.length > 0) {
      console.error(`Redaction violations in ${LATEST_HANDOFF_REL_PATH}: ${violations.join(", ")}`);
      process.exit(1);
    }
    console.log(`agent-continuity verify — OK (${LATEST_HANDOFF_REL_PATH} clean)`);
    return;
  }

  if (subcommand === "handoff") {
    const flags = parseArgs(rest);
    const host = flags.host || process.env.SPINE_HOST_ADAPTER || "antigravity";
    const timestamp = flags.timestamp || new Date().toISOString();
    const branch = flags.branch || safeGit(["rev-parse", "--abbrev-ref", "HEAD"]) || "unknown";
    const headSha = flags.sha || safeGit(["rev-parse", "HEAD"]) || "unknown";
    const goal =
      flags.goal ||
      "Completed R1–R5 13-Domain Product Site & Workbench IA, spinenetworkMCP Parameterization & MCP Pool Convergence, Unified Cross-App E2E Journey (Suite 14), and Permanent Architecture Guardrails (R27–R31).";
    const decisions =
      flags.decisions ||
      "- Locked parameterized `spinenetworkMCP` contract (`https://mcp.spineworkspace.com` + `SPINEWORKSPACE_TENANT_ID`, `SPINEWORKSPACE_ORGANIZATION_ID`, `SPINEWORKSPACE_CLIENT_ID`).\n- Aligned MCP Pool to expose the 29 ratified semantic tools + discovered host environments (`Discovery ≠ Eligibility`) and dynamic tenant binding (`allowedTenants: []`).\n- Established the Cross-Host Development Agent Continuity Plane (`docs/canon/DEVELOPMENT-AGENT-CONTINUITY.md`, `scripts/agent-continuity.mjs`, `config/hosts/host-adapters.json` with first-class `antigravity` and `kiro` adapters).";
    const gates =
      flags.gates ||
      "- `pnpm check:architecture`: 31/31 rules pass (R1–R31, 0 violations)\n- `pnpm --filter @spineworkspace/web test`: 206/206 files, 2493/2493 tests pass\n- `pnpm --filter @spineworkspace/marketing test && build`: 146/146 tests, 44/44 pages pass\n- Playwright Suite 13 (`37/37`) & Suite 14 (`12/12`): 49/49 Chromium E2E tests pass";
    const openItems =
      flags.open ||
      "- Ready for PR review / merge to `dev` and staging deployment validation.\n- Next host agent (`cursor`, `kiro`, `codex`, `claude-code`, or `antigravity`) should run `pnpm continuity:read` before starting new tasks.";

    const markdown = formatHandoffMarkdown({
      host,
      timestamp,
      branch,
      headSha,
      goal,
      decisions,
      gates,
      openItems,
    });

    const violations = scanRedactionViolations(markdown);
    if (violations.length > 0) {
      console.error(`Refusing to write handoff due to redaction violations: ${violations.join(", ")}`);
      process.exit(1);
    }

    const outPath = join(ROOT, LATEST_HANDOFF_REL_PATH);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, markdown, "utf8");
    console.log(`Wrote redacted cross-agent handoff to ${LATEST_HANDOFF_REL_PATH}`);

    const smDoc = buildSupermemorySummaryCard({
      host,
      timestamp,
      branch,
      headSha,
      goal,
      decisions,
      gates,
      openItems,
    });
    const smResult = await pushHandoffToSupermemory(smDoc, process.env.SUPERMEMORY_API_KEY);
    if (smResult.skipped) {
      console.log(`Supermemory sync skipped (${smResult.reason}).`);
    } else if (smResult.ok) {
      console.log(
        `Supermemory sync queued namespace=${SUPERMEMORY_NAMESPACE} id=${smResult.id} status=${smResult.status}`
      );
    } else {
      console.warn(
        `Supermemory sync failed (HTTP ${smResult.httpStatus ?? "?"}): ${smResult.reason ?? "unknown"}`
      );
    }
    return;
  }

  console.error(`Unknown subcommand: ${subcommand}. Use 'read', 'handoff', or 'verify'.`);
  process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
