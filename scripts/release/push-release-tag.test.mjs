import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const helper = join(root, "scripts/release/push-release-tag.sh");
const production = join(root, "scripts/release/circleci-production.sh");
const realGit = execFileSync("bash", ["-lc", "command -v git"], { encoding: "utf8" }).trim();
const token = "fixture-release-tag-token";
const origin = "https://x-access-token:checkout-marker@github.com/SpineInnovTech/spineworkspace-live.git";
const cleanOrigin = "https://github.com/SpineInnovTech/spineworkspace-live.git";

function gitRepo() {
  const directory = mkdtempSync(join(tmpdir(), "push-release-tag-"));
  const globalConfig = join(directory, "global.gitconfig");
  const bin = join(directory, "bin");
  const pushLog = join(directory, "push-args");
  const during = join(directory, "headers-during-push");
  execFileSync("mkdir", ["-p", bin]);
  writeFileSync(globalConfig, "");
  const env = {
    ...process.env,
    PATH: `${bin}:${process.env.PATH}`,
    GIT_CONFIG_GLOBAL: globalConfig,
    GIT_CONFIG_NOSYSTEM: "1",
    HELPER: helper,
    PUSH_LOG: pushLog,
    HEADER_DURING: during,
    PUSH_EXIT: "0",
    REAL_GIT: realGit,
    HOME: directory,
  };
  writeFileSync(join(bin, "git"), `#!/bin/sh
for arg in "$@"; do
  if [ "$arg" = push ]; then
    printf '%s\\n' "$@" > "$PUSH_LOG"
    "$REAL_GIT" config --show-origin --get-all http.https://github.com/.extraheader > "$HEADER_DURING" 2>/dev/null || true
    exit "$PUSH_EXIT"
  fi
done
exec "$REAL_GIT" "$@"
`, { mode: 0o755 });
  chmodSync(join(bin, "git"), 0o755);
  execFileSync(realGit, ["init", "-q", "-b", "main"], { cwd: directory, env });
  execFileSync(realGit, ["remote", "add", "origin", origin], { cwd: directory, env });
  execFileSync(realGit, ["config", "--local", "http.https://github.com/.extraheader", "AUTHORIZATION: basic CHECKOUT"], { cwd: directory, env });
  execFileSync(realGit, ["config", "--local", "--add", "http.https://github.com/.extraheader", "AUTHORIZATION: basic CHECKOUT-2"], { cwd: directory, env });
  execFileSync(realGit, ["config", "--global", "http.https://github.com/.extraheader", "AUTHORIZATION: basic GLOBALCHECKOUT"], { cwd: directory, env });
  return { directory, env, pushLog, during, globalConfig };
}

function runPush(fixture, extraEnv = {}) {
  return spawnSync("bash", ["-c", `
set -Eeuo pipefail
case "$(command -v git)" in
  "$WRAPPER_BIN"/git) ;;
  *) echo "git wrapper is not first on PATH: $(command -v git)" >&2; exit 90 ;;
esac
source "$HELPER"
push_release_tag --dry-run origin refs/tags/spine-release-test
`], {
    cwd: fixture.directory,
    env: { ...fixture.env, ...extraEnv, WRAPPER_BIN: join(fixture.directory, "bin") },
    encoding: "utf8",
  });
}

function headers(fixture, scope) {
  return execFileSync(realGit, ["config", `--${scope}`, "--get-all", "http.https://github.com/.extraheader"], {
    cwd: fixture.directory,
    env: fixture.env,
    encoding: "utf8",
  }).trim().split("\n");
}

test("a token push sends one header to a credential-free origin and restores checkout headers", () => {
  const fixture = gitRepo();
  try {
    const result = runPush(fixture, { GITHUB_TOKEN: token });
    assert.equal(result.status, 0, result.stderr);
    const args = readFileSync(fixture.pushLog, "utf8").trim().split("\n");
    const headersOnCommand = args.filter((arg) => arg.includes("extraheader="));
    assert.equal(headersOnCommand.length, 1);
    const encoded = headersOnCommand[0].split("AUTHORIZATION: basic ")[1];
    assert.equal(Buffer.from(encoded, "base64").toString("utf8"), `x-access-token:${token}`);
    assert.equal(args.includes("origin"), false);
    assert.equal(args.includes(cleanOrigin), true);
    assert.equal(args.includes(origin), false);
    const storedDuringPush = readFileSync(fixture.during, "utf8");
    assert.equal(storedDuringPush.includes("CHECKOUT"), false);
    assert.equal(storedDuringPush.includes("GLOBALCHECKOUT"), false);
    assert.deepEqual(headers(fixture, "local"), [
      "AUTHORIZATION: basic CHECKOUT",
      "AUTHORIZATION: basic CHECKOUT-2",
    ]);
    assert.deepEqual(headers(fixture, "global"), ["AUTHORIZATION: basic GLOBALCHECKOUT"]);
  } finally {
    rmSync(fixture.directory, { recursive: true, force: true });
  }
});

test("a rejected tag push still restores the checkout authorization headers", () => {
  const fixture = gitRepo();
  try {
    const result = runPush(fixture, { GITHUB_TOKEN: token, PUSH_EXIT: "9" });
    assert.equal(result.status, 9);
    assert.deepEqual(headers(fixture, "local"), [
      "AUTHORIZATION: basic CHECKOUT",
      "AUTHORIZATION: basic CHECKOUT-2",
    ]);
    assert.deepEqual(headers(fixture, "global"), ["AUTHORIZATION: basic GLOBALCHECKOUT"]);
  } finally {
    rmSync(fixture.directory, { recursive: true, force: true });
  }
});

test("without a token the checkout header is left in place and origin is unchanged", () => {
  const fixture = gitRepo();
  try {
    const env = { ...fixture.env };
    delete env.GITHUB_TOKEN;
    const result = runPush({ ...fixture, env });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(readFileSync(fixture.pushLog, "utf8").trim().split("\n"), [
      "push",
      "--dry-run",
      "origin",
      "refs/tags/spine-release-test",
    ]);
    assert.deepEqual(headers(fixture, "local"), [
      "AUTHORIZATION: basic CHECKOUT",
      "AUTHORIZATION: basic CHECKOUT-2",
    ]);
  } finally {
    rmSync(fixture.directory, { recursive: true, force: true });
  }
});

test("production publication uses the single-header tag push and continues rollback after a version read failure", () => {
  const src = readFileSync(production, "utf8");
  assert.match(src, /source "\$ROOT_DIR\/scripts\/release\/push-release-tag\.sh"/);
  assert.match(src, /push_release_tag --dry-run origin "refs\/tags\/\$TAG"/);
  assert.match(src, /push_release_tag origin "refs\/tags\/\$TAG"/);
  assert.doesNotMatch(src, /git -c "http\.https:\/\/github\.com\/\.extraheader=/);
  assert.doesNotMatch(src, /git push(?: --dry-run)? origin "refs\/tags\//);
  const fn = src.slice(src.indexOf("active_version() {"), src.indexOf("\nif [[ \"$MODE\" == rollback ]];"));
  assert.match(fn, /return 1/);
  assert.doesNotMatch(fn, /\bfail "/);
  assert.doesNotMatch(fn, /\bexit\s/);
  assert.match(src, /version="\$\(active_version "\$\{PUBLISHED\[\$i\]\}"\)" \|\| rollback_failed=1/);
  const continued = spawnSync("bash", ["-c", `
set -Eeuo pipefail
active_version() { echo blocked >&2; return 1; }
rollback_failed=0
seen=""
for name in web marketing; do
  version="$(active_version)" || rollback_failed=1
  seen="$seen $name"
done
echo "$rollback_failed$seen"
`], { encoding: "utf8" });
  assert.equal(continued.status, 0, continued.stderr);
  assert.match(continued.stdout, /^1 web marketing\n/);
});
