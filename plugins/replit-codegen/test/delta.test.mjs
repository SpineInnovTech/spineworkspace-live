import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { apply, compare, InputError, safeRelPath, sameText } from "../scripts/replit-delta.mjs";
import { addedLinesByFile, audit, run as runAudit } from "../scripts/audit-landing.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CLI = join(ROOT, "scripts", "replit-delta.mjs");

function sh(cwd, ...args) {
  const r = spawnSync("git", args, { cwd, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout.trim();
}

function put(dir, files) {
  for (const [p, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), text);
  }
}

function repoWith(files) {
  const dir = mkdtempSync(join(tmpdir(), "rc-repo-"));
  sh(dir, "init", "-q", "-b", "main");
  sh(dir, "config", "user.email", "t@example.com");
  sh(dir, "config", "user.name", "t");
  put(dir, files);
  sh(dir, "add", "-A");
  sh(dir, "commit", "-qm", "base");
  return dir;
}

const read = (dir, p) => readFileSync(join(dir, p), "utf8");
const snap = (files) => {
  const d = mkdtempSync(join(tmpdir(), "rc-snap-"));
  put(d, files);
  return d;
};

test("safeRelPath refuses escapes and .git", () => {
  assert.equal(safeRelPath("./src/a.ts"), "src/a.ts");
  for (const bad of ["../x", "/etc/passwd", "a/../../b", ".git/config", "C:/x", ""]) {
    assert.throws(() => safeRelPath(bad), InputError, bad);
  }
});

test("sameText ignores CRLF and final newlines only", () => {
  assert.ok(sameText("a\nb\n", "a\r\nb"));
  assert.ok(!sameText("a\nb\n", "a\nc\n"));
  assert.ok(sameText(null, null));
  assert.ok(!sameText(null, ""));
});

test("apply: added, modified, deleted and untouched files land; main's own edits survive", () => {
  const repo = repoWith({ "src/a.ts": "a1\n", "src/b.ts": "b1\n", "src/c.ts": "c1\n", "src/keep.ts": "main-newer\n" });
  // The Repl started from older content of keep.ts and did not touch it.
  const before = snap({ "src/a.ts": "a1\n", "src/b.ts": "b1\n", "src/c.ts": "c1\n", "src/keep.ts": "repl-older\n" });
  const after = snap({ "src/a.ts": "a2\n", "src/b.ts": "b1\n", "src/keep.ts": "repl-older\n", "src/new/d.ts": "d\n" });
  const r = apply({ repo, before, after, deleted: ["src/c.ts"] });
  assert.deepEqual(r.added, ["src/new/d.ts"]);
  assert.deepEqual(r.modified, ["src/a.ts"]);
  assert.deepEqual(r.deleted, ["src/c.ts"]);
  assert.deepEqual(r.unchanged.sort(), ["src/b.ts", "src/keep.ts"]);
  assert.deepEqual(r.conflicts, []);
  assert.equal(read(repo, "src/a.ts"), "a2\n");
  assert.equal(read(repo, "src/keep.ts"), "main-newer\n");
  assert.equal(read(repo, "src/new/d.ts"), "d\n");
  assert.ok(!existsSync(join(repo, "src/c.ts")));
});

test("apply: non-overlapping edits on both sides merge cleanly", () => {
  const base = "one\ntwo\nthree\nfour\nfive\nsix\n";
  const repo = repoWith({ "f.txt": base.replace("one", "ONE-main") });
  const r = apply({ repo, before: snap({ "f.txt": base }), after: snap({ "f.txt": base.replace("six", "SIX-replit") }) });
  assert.deepEqual(r.merged, ["f.txt"]);
  assert.equal(read(repo, "f.txt"), "ONE-main\ntwo\nthree\nfour\nfive\nSIX-replit\n");
});

test("apply: overlapping edits are written with conflict markers and exit code 3", () => {
  const repo = repoWith({ "f.txt": "x-main\n" });
  const before = snap({ "f.txt": "x\n" });
  const after = snap({ "f.txt": "x-replit\n" });
  const cli = spawnSync(process.execPath, [CLI, "apply", "--repo", repo, "--before", before, "--after", after], { encoding: "utf8" });
  assert.equal(cli.status, 3);
  const out = JSON.parse(cli.stdout);
  assert.equal(out.conflicts[0].path, "f.txt");
  assert.match(read(repo, "f.txt"), /<<<<<<< main[\s\S]*>>>>>>> replit/);
});

test("apply: a file read before but not after is an error unless declared", () => {
  const repo = repoWith({ "a.ts": "1\n" });
  const before = snap({ "a.ts": "1\n" });
  const after = snap({});
  assert.throws(() => apply({ repo, before, after }), /not in the after snapshot/);
  const r = apply({ repo, before, after, unchanged: ["a.ts"] });
  assert.deepEqual(r.unchanged, ["a.ts"]);
  assert.equal(read(repo, "a.ts"), "1\n");
});

test("apply: deletion of a file main changed is a conflict and leaves it alone", () => {
  const repo = repoWith({ "a.ts": "main-changed\n" });
  const r = apply({ repo, before: snap({ "a.ts": "old\n" }), after: snap({}), deleted: ["a.ts"] });
  assert.equal(r.conflicts.length, 1);
  assert.equal(read(repo, "a.ts"), "main-changed\n");
});

test("apply --base-ref harvests Repl work made on an older commit without reverting main", () => {
  const repo = repoWith({ "g.ts": "l1\nl2\nl3\nl4\nl5\n" });
  const old = sh(repo, "rev-parse", "HEAD");
  put(repo, { "g.ts": "l1-main\nl2\nl3\nl4\nl5\n" });
  sh(repo, "commit", "-qam", "main moves on");
  const after = snap({ "g.ts": "l1\nl2\nl3\nl4\nl5-repl\n", "h.ts": "new\n" });
  const r = apply({ repo, after, baseRef: old });
  assert.equal(r.base, old);
  assert.deepEqual(r.merged, ["g.ts"]);
  assert.deepEqual(r.added, ["h.ts"]);
  assert.equal(read(repo, "g.ts"), "l1-main\nl2\nl3\nl4\nl5-repl\n");
  assert.throws(() => apply({ repo, after, baseRef: "deadbeef" }), /base ref not found/);
});

test("apply --dry-run writes nothing; final newline style is kept", () => {
  const repo = repoWith({ "a.ts": "1\n" });
  const dry = apply({ repo, before: snap({ "a.ts": "1\n" }), after: snap({ "a.ts": "2" }), dryRun: true });
  assert.deepEqual(dry.modified, ["a.ts"]);
  assert.equal(read(repo, "a.ts"), "1\n");
  apply({ repo, before: snap({ "a.ts": "1\n" }), after: snap({ "a.ts": "2" }) });
  assert.equal(read(repo, "a.ts"), "2\n");
});

test("compare reports drift between a Repl snapshot and the checkout or a ref", () => {
  const repo = repoWith({ "a.ts": "1\n", "b.ts": "2\n" });
  const s = snap({ "a.ts": "1\r\n", "b.ts": "changed\n", "c.ts": "3\n" });
  const r = compare({ repo, snapshot: s });
  assert.deepEqual(r.identical, ["a.ts"]);
  assert.deepEqual(r.differs, ["b.ts"]);
  assert.deepEqual(r.missingInRepo, ["c.ts"]);
  assert.equal(compare({ repo, snapshot: s, ref: "HEAD" }).against, "HEAD");
});

test("addedLinesByFile reads git -U0 output", () => {
  const diff = ["diff --git a/x.ts b/x.ts", "--- a/x.ts", "+++ b/x.ts", "@@ -1 +1 @@", "-old", "+new", "+++not-a-header-in-body"].join("\n");
  assert.deepEqual(addedLinesByFile(diff), { "x.ts": ["new", "++not-a-header-in-body"] });
});

test("audit blocks scope escapes, protected paths, secrets and Replit Auth; warns on lockfiles", () => {
  const files = [
    { status: "M", path: "apps/platform/src/x.tsx" },
    { status: "M", path: ".replit" },
    { status: "M", path: "pnpm-lock.yaml" },
    { status: "A", path: "services/gateway/auth.ts" },
  ];
  const added = {
    "apps/platform/src/x.tsx": ["const k = 'AKIAABCDEFGHIJKLMNOP';"],
    "services/gateway/auth.ts": ["fetch('https://replit.com/oidc/token')"],
  };
  const r = audit({ files, added, scope: ["apps/platform/", "pnpm-lock.yaml"], protectedPaths: ["services/gateway/"] });
  const rules = r.findings.map((f) => `${f.severity}:${f.rule}:${f.path}`);
  assert.ok(rules.includes("block:secret.aws-key:apps/platform/src/x.tsx"));
  assert.ok(rules.includes("block:protected-path:.replit"));
  assert.ok(rules.includes("block:scope:.replit"));
  assert.ok(rules.includes("warn:watched-path:pnpm-lock.yaml"));
  assert.ok(rules.includes("block:scope:services/gateway/auth.ts"));
  assert.ok(rules.includes("block:protected-path:services/gateway/auth.ts"));
  assert.ok(rules.includes("block:authority.replit-auth:services/gateway/auth.ts"));
  assert.equal(r.ok, false);
  const allowed = audit({ files: [{ status: "M", path: ".replit" }], added: {}, allow: [".replit"] });
  assert.equal(allowed.ok, true);
});

test("audit run() sees tracked edits and untracked files in a real checkout", () => {
  const repo = repoWith({ "src/a.ts": "1\n" });
  put(repo, { "src/a.ts": "1\n2\n", "src/new.ts": "const t = 'ghp_" + "a".repeat(36) + "';\n" });
  const r = runAudit({ repo, scope: ["src/"] });
  assert.deepEqual(r.files.sort(), ["A src/new.ts", "M src/a.ts"]);
  assert.equal(r.findings.length, 1);
  assert.equal(r.findings[0].rule, "secret.github-token");
  assert.equal(r.ok, false);
});
