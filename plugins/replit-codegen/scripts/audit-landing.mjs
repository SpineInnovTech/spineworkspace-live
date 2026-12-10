#!/usr/bin/env node
/**
 * Audit what a Replit landing changed in the local checkout before it is
 * committed: files outside the agreed scope, protected paths, lockfiles, and
 * added lines that carry secrets or a second identity or data authority
 * (Replit Auth, Replit DB).
 *
 *   audit-landing.mjs [--repo DIR] [--base REF] [--scope a/,b.ts] [--allow path,path]
 *
 * --base defaults to HEAD (audit the uncommitted landing); use the merge base
 * with main to audit a branch after committing. Untracked files count as
 * added in full. Prints JSON; exits 1 when a finding blocks, 0 otherwise.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { loadConfig, matchesAny } from "./lib/config.mjs";

export const BUILTIN_PROTECTED = [".replit", "replit.nix", "replit.md", ".git/", ".env", ".env.*", "**/.env", "**/.env.*"];
export const BUILTIN_WARN = ["pnpm-lock.yaml", "package-lock.json", "yarn.lock", "bun.lockb", "bun.lock"];

export const CONTENT_RULES = [
  { id: "secret.aws-key", severity: "block", re: /\bAKIA[0-9A-Z]{16}\b/, why: "AWS access key" },
  { id: "secret.private-key", severity: "block", re: /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/, why: "private key" },
  { id: "secret.github-token", severity: "block", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{22,}/, why: "GitHub token" },
  { id: "secret.anthropic-key", severity: "block", re: /\bsk-ant-[A-Za-z0-9_-]{20,}/, why: "Anthropic API key" },
  { id: "secret.openai-style-key", severity: "block", re: /\bsk-(?:proj-|or-v1-)?[A-Za-z0-9_-]{32,}/, why: "API secret key (sk-...)" },
  { id: "secret.stripe-live", severity: "block", re: /\b[rs]k_live_[A-Za-z0-9]{16,}/, why: "Stripe live key" },
  { id: "secret.slack-token", severity: "block", re: /\bxox[abprs]-[A-Za-z0-9-]{10,}/, why: "Slack token" },
  { id: "secret.google-api-key", severity: "block", re: /\bAIza[0-9A-Za-z_-]{35}\b/, why: "Google API key" },
  { id: "authority.replit-auth", severity: "block", re: /replit\.com\/oidc|@replit\/repl-auth|X-Replit-User|REPLIT_DOMAINS/, why: "Replit Auth would be a second identity authority" },
  { id: "authority.replit-db", severity: "block", re: /@replit\/database|REPLIT_DB_URL/, why: "Replit DB would be a second data store" },
  { id: "replit.dev-plugin", severity: "warn", re: /@replit\/vite-plugin-[a-z-]+/, why: "Replit-only dev plugin; it should not reach shared build config" },
];

function git(repo, args) {
  const r = spawnSync("git", args, { cwd: repo, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")} failed: ${r.stderr.trim()}`);
  return r.stdout;
}

/** Parse `git diff -U0` into { path: [added lines] }. */
export function addedLinesByFile(diffText) {
  const out = {};
  let file = null;
  let inHeader = false;
  for (const line of diffText.split("\n")) {
    if (line.startsWith("diff --git ")) {
      inHeader = true;
      file = null;
    } else if (inHeader && line.startsWith("+++ ")) {
      const p = line.slice(4).trim();
      file = p === "/dev/null" ? null : p.replace(/^b\//, "");
      if (file) out[file] ??= [];
    } else if (line.startsWith("@@")) {
      inHeader = false;
    } else if (!inHeader && file && line.startsWith("+")) {
      // inside a hunk every "+" line is content, even "+++i;"
      out[file].push(line.slice(1));
    }
  }
  return out;
}

export function changedFiles(repo, base) {
  const tracked = git(repo, ["diff", "--name-status", "--no-renames", base, "--"])
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      const [status, path] = l.split("\t");
      return { status: status[0], path };
    });
  const untracked = git(repo, ["ls-files", "--others", "--exclude-standard"])
    .split("\n")
    .filter(Boolean)
    .map((path) => ({ status: "A", path, untracked: true }));
  return [...tracked, ...untracked];
}

function inScope(path, scope) {
  if (!scope.length) return true;
  return scope.some((s) => (s.endsWith("/") ? path.startsWith(s) : path === s || path.startsWith(`${s}/`)));
}

/**
 * Pure audit over a list of changed files and their added lines.
 * files: [{ status, path }], added: { path: [lines] }
 */
export function audit({ files, added, scope = [], allow = [], protectedPaths = [], warnPaths = [] }) {
  const findings = [];
  const allowed = (p) => allow.includes(p);
  const protectedAll = [...BUILTIN_PROTECTED, ...protectedPaths];
  const warnAll = [...BUILTIN_WARN, ...warnPaths];
  for (const f of files) {
    if (allowed(f.path)) continue;
    if (!inScope(f.path, scope)) findings.push({ severity: "block", rule: "scope", path: f.path, why: "outside the agreed scope" });
    const prot = matchesAny(f.path, protectedAll);
    if (prot) findings.push({ severity: "block", rule: "protected-path", path: f.path, why: `protected path (${prot})` });
    const warn = matchesAny(f.path, warnAll);
    if (warn) findings.push({ severity: "warn", rule: "watched-path", path: f.path, why: `review closely (${warn}); dependency changes need a reason` });
  }
  for (const [path, lines] of Object.entries(added)) {
    lines.forEach((line, i) => {
      for (const rule of CONTENT_RULES) {
        if (rule.re.test(line)) {
          findings.push({ severity: rule.severity, rule: rule.id, path, addedLine: i + 1, why: rule.why });
        }
      }
    });
  }
  const blocking = findings.filter((f) => f.severity === "block").length;
  return { files: files.map((f) => `${f.status} ${f.path}`), findings, blocking, ok: blocking === 0 };
}

export function run({ repo, base = "HEAD", scope = [], allow = [] }) {
  const root = resolve(repo);
  const { config, error } = loadConfig({ projectDir: root, env: process.env });
  const files = changedFiles(root, base);
  const added = addedLinesByFile(git(root, ["diff", "-U0", "--no-renames", base, "--"]));
  for (const f of files.filter((x) => x.untracked)) {
    try {
      const full = join(root, f.path);
      if (statSync(full).size <= 2 * 1024 * 1024) added[f.path] = readFileSync(full, "utf8").split("\n");
    } catch {
      /* unreadable files are still listed by path */
    }
  }
  const result = audit({ files, added, scope, allow, protectedPaths: config.protectedPaths, warnPaths: config.warnPaths });
  if (error) result.configError = error;
  return result;
}

function list(v) {
  return v ? String(v).split(",").map((s) => s.trim()).filter(Boolean) : [];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const args = process.argv.slice(2);
  const opt = (name) => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 ? args[i + 1] : undefined;
  };
  try {
    const result = run({ repo: opt("repo") ?? process.cwd(), base: opt("base") ?? "HEAD", scope: list(opt("scope")), allow: list(opt("allow")) });
    process.stdout.write(JSON.stringify(result, null, 2) + "\n");
    process.exit(result.ok ? 0 : 1);
  } catch (e) {
    process.stderr.write(`audit-landing: ${e.message}\n`);
    process.exit(2);
  }
}
