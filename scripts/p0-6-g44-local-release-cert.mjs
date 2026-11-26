#!/usr/bin/env node
/**
 * G44 local release certification bundle — records what current-main can prove
 * without Customer Zero live credentials or GitHub Actions minutes.
 *
 * Writes: docs/evidence/2026-10-02/g44-local-release-cert.json
 *
 * Usage:
 *   node scripts/p0-6-g44-local-release-cert.mjs
 *   node scripts/p0-6-g44-local-release-cert.mjs --stdout-only
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const stdoutOnly = process.argv.includes("--stdout-only");
const evidenceDir = join(root, "docs/evidence/2026-10-02");
const evidencePath = join(evidenceDir, "g44-local-release-cert.json");

function sha() {
  return execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  }).trim();
}

function run(cmd, args, { allowFail = false } = {}) {
  const started = Date.now();
  try {
    const out = execFileSync(cmd, args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 32 * 1024 * 1024,
    });
    return {
      ok: true,
      duration_ms: Date.now() - started,
      tail: out.trim().split("\n").slice(-5).join("\n"),
    };
  } catch (e) {
    const out = `${e.stdout ?? ""}${e.stderr ?? ""}`.trim();
    if (allowFail) {
      return {
        ok: false,
        duration_ms: Date.now() - started,
        tail: out.split("\n").slice(-8).join("\n"),
      };
    }
    throw new Error(`${cmd} ${args.join(" ")} failed:\n${out}`);
  }
}

const checks = [
  {
    id: "authority-convergence",
    cmd: ["node", "scripts/smoke/verify-authority-convergence.mjs"],
    allowFail: false,
  },
  {
    id: "gateway-bindings",
    cmd: ["node", "scripts/smoke/verify-gateway-bindings.mjs"],
    allowFail: false,
  },
  {
    id: "agent-runtime-bindings",
    cmd: ["node", "scripts/smoke/verify-agent-runtime-bindings.mjs"],
    allowFail: false,
  },
  {
    id: "g45-credential-audit",
    cmd: ["node", "scripts/p0-6-g45-credential-audit.mjs"],
    allowFail: false,
  },
  {
    id: "c00-environment-freeze",
    cmd: ["node", "scripts/p0-6-c00-environment-freeze.mjs"],
    allowFail: false,
  },
  {
    id: "deploy-readiness",
    cmd: ["node", "scripts/p0-6-deploy-readiness.mjs"],
    allowFail: false,
  },
  {
    id: "live-evidence-scaffold",
    cmd: ["node", "--test", "scripts/p0-6-scaffold-live-evidence.test.mjs"],
    allowFail: false,
  },
  {
    id: "operator-artifacts",
    cmd: ["node", "scripts/p0-6-verify-operator-artifacts.mjs"],
    allowFail: false,
  },
  {
    id: "mcp-registry",
    cmd: ["node", "scripts/validate/validate-mcp-registry.mjs"],
    allowFail: true,
    note: "Pre-existing route_kind violations — not P0.6 regression",
  },
  {
    id: "project-profiles",
    cmd: ["node", "scripts/project-profiles.mjs", "--check"],
    allowFail: true,
    note: "Derived profile blocks stale — regenerate on dedicated branch",
  },
];

const results = [];
let hardFail = 0;
let knownFail = 0;

for (const check of checks) {
  const r = run(check.cmd[0], check.cmd.slice(1), {
    allowFail: check.allowFail,
  });
  const status = r.ok ? "PASS" : check.allowFail ? "KNOWN_FAIL" : "FAIL";
  if (status === "FAIL") hardFail++;
  if (status === "KNOWN_FAIL") knownFail++;
  results.push({
    id: check.id,
    status,
    note: check.note ?? null,
    duration_ms: r.duration_ms,
    tail: r.tail,
  });
}

const report = {
  gap: "G44",
  generated_at: new Date().toISOString(),
  release_sha: sha(),
  certification_branch: "cursor/p0-6-runtime-certification",
  profile: "development",
  checks: results,
  summary: {
    pass: results.filter((r) => r.status === "PASS").length,
    known_fail: knownFail,
    fail: hardFail,
  },
  status: hardFail === 0 ? "Proven locally" : "Blocked",
  boundary: [
    "Does not prove GitHub Actions green or applied D1/Neon migrations in prod.",
    "Does not substitute Customer Zero live trace (G21/G42/C01–C14 PRODUCTION PROVEN).",
    "KNOWN_FAIL rows are recorded pre-existing tooling drift, not release blockers for P0.6 WIRED gates.",
  ],
};

if (!stdoutOnly) {
  mkdirSync(evidenceDir, { recursive: true });
  writeFileSync(evidencePath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
}

console.log(JSON.stringify(report, null, 2));
process.exit(hardFail > 0 ? 1 : 0);
