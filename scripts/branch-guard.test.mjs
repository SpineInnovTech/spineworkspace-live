import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const guard = fileURLToPath(new URL("./branch-guard.sh", import.meta.url));
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "spine-branch-guard-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const cwd = join(root, "work");
  const remote = join(root, "remote.git");
  const bin = join(root, "bin");
  mkdirSync(cwd); mkdirSync(bin);
  const git = (...args) => {
    const result = spawnSync("git", args, { cwd, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  git("init", "-b", "dev");
  git("config", "user.name", "Policy test");
  git("config", "user.email", "test@example.invalid");
  git("-c", "core.hooksPath=/dev/null", "commit", "--allow-empty", "-m", "fixture");
  git("branch", "main");
  git("clone", "--bare", cwd, remote);
  git("remote", "add", "origin", remote);
  writeFileSync(join(bin, "gh"), `#!/bin/sh
case "$GH_TEST_STATE" in
  fail) exit 1 ;;
  invalid) echo unavailable ;;
  open) echo 1 ;;
  *) echo 0 ;;
esac
`, { mode: 0o755 });
  function run(args, state = "closed") {
    return spawnSync("bash", [guard, ...args], {
      cwd, encoding: "utf8", env: { ...process.env, GH_TEST_STATE: state, PATH: `${bin}:${process.env.PATH}` },
    });
  }
  return { cwd, git, run, remote };
}
const output = result => `${result.stdout}\n${result.stderr}`;

test("permits optional feature work only from clean, current dev with no PR", t => {
  const f = fixture(t);
  const result = f.run(["pre-branch"]);
  assert.equal(result.status, 0, output(result));
});
for (const state of ["open", "fail", "invalid"]) {
  test(`blocks new feature branches when PR lookup is ${state}`, t => {
    const f = fixture(t);
    const result = f.run(["pre-branch"], state);
    assert.notEqual(result.status, 0);
    assert.match(output(result), /PR|GitHub/);
  });
}
test("blocks a stale remote rather than guessing when fetch fails", t => {
  const f = fixture(t);
  f.git("remote", "set-url", "origin", join(f.cwd, "absent.git"));
  assert.notEqual(f.run(["pre-branch"]).status, 0);
});
test("blocks feature creation from main", t => {
  const f = fixture(t); f.git("switch", "main");
  assert.notEqual(f.run(["pre-branch"]).status, 0);
});
test("blocks feature creation from a dirty dev worktree", t => {
  const f = fixture(t); writeFileSync(join(f.cwd, "unfinished.txt"), "existing work");
  assert.notEqual(f.run(["pre-branch"]).status, 0);
});
test("blocks new work when main is ahead of dev", t => {
  const f = fixture(t);
  f.git("switch", "main");
  f.git("-c", "core.hooksPath=/dev/null", "commit", "--allow-empty", "-m", "main ahead");
  const sha = f.git("rev-parse", "HEAD");
  f.git("--git-dir", f.remote, "fetch", f.cwd, "main");
  f.git("--git-dir", f.remote, "update-ref", "refs/heads/main", sha);
  f.git("switch", "dev");
  assert.notEqual(f.run(["pre-branch"]).status, 0);
});
test("v0 can continue existing work directly on updated dev even with a PR open", t => {
  const f = fixture(t);
  assert.equal(f.run(["work-dev"], "open").status, 0);
  f.git("switch", "-c", "v0/existing");
  assert.notEqual(f.run(["work-dev"], "open").status, 0);
});
for (const [head, base, allowed] of [
  ["dev", "main", true], ["main", "dev", true], ["fix/existing", "dev", true],
  ["v0/existing", "dev", true], ["fix/existing", "main", false],
  ["dev", "staging", false], ["staging", "main", false],
]) {
  test(`${head} -> ${base} is ${allowed ? "allowed" : "rejected"}`, t => {
    const f = fixture(t);
    if (!["dev", "main"].includes(head)) f.git("switch", "-c", head);
    else f.git("switch", head);
    const result = f.run(["check-pr", base]);
    assert.equal(result.status === 0, allowed, output(result));
  });
}
