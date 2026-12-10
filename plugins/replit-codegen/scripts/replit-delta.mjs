#!/usr/bin/env node
/**
 * Land a Repl's changes in a local git checkout with a per-file 3-way merge.
 *
 * Snapshots are plain directories that mirror repo-relative paths, written from
 * read_app_file results:
 *   before/  the scoped files as they were in the Repl before Replit Agent ran
 *   after/   the same files (and any new ones) after it ran
 *
 * The merge base is the `before` snapshot, or a git commit (`--base-ref`) when
 * the Repl's files are known to come from that commit (harvesting older work).
 * Only what changed in the Repl between base and after is applied; anything
 * main changed meanwhile is kept, and both-sides edits go through
 * `git merge-file`. Nothing is committed or pushed.
 *
 *   replit-delta.mjs compare --snapshot DIR [--repo DIR] [--ref REF]
 *   replit-delta.mjs apply   --after DIR (--before DIR | --base-ref REF)
 *                            [--deleted a,b] [--unchanged a,b] [--repo DIR] [--dry-run]
 *
 * Prints JSON. Exit codes: 0 ok, 2 usage or input error, 3 merge conflicts.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, unlinkSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

export class InputError extends Error {}

const IGNORED_DIRS = new Set([".git", "node_modules"]);

/** Repo-relative POSIX path, refusing absolute paths, `..` and the .git directory. */
export function safeRelPath(p) {
  if (typeof p !== "string" || !p.trim()) throw new InputError(`empty path`);
  const posix = p.trim().replace(/\\/g, "/").replace(/^\.\//, "");
  if (posix.startsWith("/") || /^[A-Za-z]:/.test(posix)) throw new InputError(`absolute path not allowed: ${p}`);
  const parts = posix.split("/");
  if (parts.some((s) => s === ".." || s === "")) throw new InputError(`path must be repo-relative without "..": ${p}`);
  if (parts[0] === ".git") throw new InputError(`refusing to touch .git: ${p}`);
  return posix;
}

export function listFiles(dir) {
  const out = [];
  if (!dir || !existsSync(dir)) return out;
  const walk = (d) => {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name)) walk(join(d, entry.name));
      } else if (entry.isFile()) {
        out.push(relative(dir, join(d, entry.name)).split(sep).join("/"));
      }
    }
  };
  walk(dir);
  return out.sort();
}

function readOrNull(file) {
  return existsSync(file) && statSync(file).isFile() ? readFileSync(file, "utf8") : null;
}

/** Equality that ignores CRLF vs LF and a missing or extra final newline. */
export function sameText(a, b) {
  if (a === null || b === null) return a === b;
  const n = (s) => s.replace(/\r\n/g, "\n").replace(/\n+$/, "");
  return n(a) === n(b);
}

/** Keep the final-newline convention of the file being replaced. */
function withEol(text, like) {
  if (like === null || like === undefined) return text;
  const wants = like.endsWith("\n");
  if (wants && !text.endsWith("\n")) return text + "\n";
  return text;
}

function git(repo, args, opts = {}) {
  return spawnSync("git", args, { cwd: repo, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, ...opts });
}

export function gitShow(repo, ref, path) {
  const r = git(repo, ["show", `${ref}:${path}`]);
  return r.status === 0 ? r.stdout : null;
}

function assertRef(repo, ref) {
  const r = git(repo, ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]);
  if (r.status !== 0) throw new InputError(`base ref not found in ${repo}: ${ref} (fetch it first)`);
  return r.stdout.trim();
}

/** 3-way merge of text via git merge-file. Returns { text, conflicts }. */
export function mergeText(current, base, other) {
  const dir = mkdtempSync(join(tmpdir(), "replit-delta-"));
  try {
    const f = (name, text) => {
      const p = join(dir, name);
      writeFileSync(p, text ?? "");
      return p;
    };
    const cur = f("current", current);
    const bas = f("base", base);
    const oth = f("other", other);
    const r = spawnSync("git", ["merge-file", "-p", "-L", "main", "-L", "replit-base", "-L", "replit", cur, bas, oth], {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
    if (r.status < 0 || r.status === null || r.error) throw new Error(`git merge-file failed: ${r.stderr || r.error}`);
    return { text: r.stdout, conflicts: r.status };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function parseList(value) {
  if (!value) return [];
  return String(value)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map(safeRelPath);
}

/**
 * Plan (and unless dryRun, perform) the landing. Pure apart from reading the
 * snapshots and the repo, and writing the results into the repo.
 */
export function apply({ repo, after, before = null, baseRef = null, deleted = [], unchanged = [], dryRun = false }) {
  if (!after || !existsSync(after)) throw new InputError(`--after directory not found: ${after}`);
  if (!before && !baseRef) throw new InputError("give --before DIR or --base-ref REF");
  if (before && baseRef) throw new InputError("give only one of --before and --base-ref");
  if (before && !existsSync(before)) throw new InputError(`--before directory not found: ${before}`);
  const repoRoot = resolve(repo);
  const resolvedBase = baseRef ? assertRef(repoRoot, baseRef) : null;

  const afterFiles = new Set(listFiles(after).map(safeRelPath));
  const beforeFiles = new Set(before ? listFiles(before).map(safeRelPath) : []);
  const deletedSet = new Set(deleted.map(safeRelPath));
  const unchangedSet = new Set(unchanged.map(safeRelPath));
  for (const p of deletedSet) {
    if (afterFiles.has(p)) throw new InputError(`${p} is listed as deleted but is in the after snapshot`);
  }

  const paths = new Set([...afterFiles, ...beforeFiles, ...deletedSet]);
  const result = { mode: before ? "snapshot" : "base-ref", base: resolvedBase, added: [], modified: [], merged: [], deleted: [], unchanged: [], conflicts: [] };
  const writes = [];

  for (const p of [...paths].sort()) {
    if (unchangedSet.has(p) && !afterFiles.has(p)) {
      result.unchanged.push(p);
      continue;
    }
    const base = before ? readOrNull(join(before, p)) : gitShow(repoRoot, resolvedBase, p);
    let other;
    if (afterFiles.has(p)) other = readFileSync(join(after, p), "utf8");
    else if (deletedSet.has(p)) other = null;
    else {
      throw new InputError(`${p} is in the before snapshot but not in the after snapshot: read it again, or pass it in --deleted or --unchanged`);
    }
    const target = join(repoRoot, p);
    const current = readOrNull(target);

    if (sameText(base, other)) {
      result.unchanged.push(p);
      continue;
    }
    if (base === null) {
      // added in the Repl
      if (current === null) {
        result.added.push(p);
        writes.push({ p, text: other });
      } else if (sameText(current, other)) result.unchanged.push(p);
      else {
        const m = mergeText(current, "", other);
        result.conflicts.push({ path: p, why: "added in the Repl, but a different file already exists here" });
        writes.push({ p, text: m.text });
      }
      continue;
    }
    if (other === null) {
      // deleted in the Repl
      if (current === null) result.unchanged.push(p);
      else if (sameText(current, base)) {
        result.deleted.push(p);
        writes.push({ p, remove: true });
      } else result.conflicts.push({ path: p, why: "deleted in the Repl, but changed here since the base; left as is" });
      continue;
    }
    // modified in the Repl
    if (current === null) {
      result.conflicts.push({ path: p, why: "changed in the Repl, but deleted here since the base; not restored" });
    } else if (sameText(current, other)) result.unchanged.push(p);
    else if (sameText(current, base)) {
      result.modified.push(p);
      writes.push({ p, text: withEol(other, current) });
    } else {
      const m = mergeText(current, base, other);
      if (m.conflicts > 0) result.conflicts.push({ path: p, why: `both sides changed; ${m.conflicts} conflict(s) marked in the file` });
      else result.merged.push(p);
      writes.push({ p, text: m.text });
    }
  }

  if (!dryRun) {
    for (const w of writes) {
      const target = join(repoRoot, w.p);
      if (w.remove) unlinkSync(target);
      else {
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, w.text);
      }
    }
  }
  result.dryRun = dryRun;
  return result;
}

/** Compare a snapshot with the repo (working tree, or a git ref). */
export function compare({ repo, snapshot, ref = null }) {
  if (!snapshot || !existsSync(snapshot)) throw new InputError(`--snapshot directory not found: ${snapshot}`);
  const repoRoot = resolve(repo);
  if (ref) assertRef(repoRoot, ref);
  const out = { against: ref ?? "working tree", identical: [], differs: [], missingInRepo: [] };
  for (const p of listFiles(snapshot).map(safeRelPath)) {
    const snap = readFileSync(join(snapshot, p), "utf8");
    const mine = ref ? gitShow(repoRoot, ref, p) : readOrNull(join(repoRoot, p));
    if (mine === null) out.missingInRepo.push(p);
    else if (sameText(mine, snap)) out.identical.push(p);
    else out.differs.push(p);
  }
  return out;
}

export function parseArgs(argv) {
  const [command, ...rest] = argv;
  const opts = {};
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (!a.startsWith("--")) throw new InputError(`unexpected argument: ${a}`);
    const key = a.slice(2);
    if (key === "dry-run") opts.dryRun = true;
    else {
      const v = rest[++i];
      if (v === undefined) throw new InputError(`${a} needs a value`);
      opts[key.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
    }
  }
  return { command, opts };
}

export function main(argv, cwd = process.cwd()) {
  const { command, opts } = parseArgs(argv);
  const repo = opts.repo ?? cwd;
  if (command === "apply") {
    const r = apply({
      repo,
      after: opts.after,
      before: opts.before ?? null,
      baseRef: opts.baseRef ?? null,
      deleted: parseList(opts.deleted),
      unchanged: parseList(opts.unchanged),
      dryRun: Boolean(opts.dryRun),
    });
    return { output: r, code: r.conflicts.length ? 3 : 0 };
  }
  if (command === "compare") {
    return { output: compare({ repo, snapshot: opts.snapshot, ref: opts.ref ?? null }), code: 0 };
  }
  throw new InputError("usage: replit-delta.mjs <apply|compare> ... (see the header of this file)");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    const { output, code } = main(process.argv.slice(2));
    process.stdout.write(JSON.stringify(output, null, 2) + "\n");
    process.exit(code);
  } catch (e) {
    process.stderr.write(`replit-delta: ${e.message}\n`);
    process.exit(e instanceof InputError ? 2 : 1);
  }
}
