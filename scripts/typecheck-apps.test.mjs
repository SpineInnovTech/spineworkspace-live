import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, writeSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { typecheckApps } from "./typecheck-apps.mjs";

function fixture(t, packages) {
  const root = mkdtempSync(join(tmpdir(), "iw-app-check-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "apps"));
  for (const [app, scripts] of Object.entries(packages)) {
    mkdirSync(join(root, "apps", app));
    writeFileSync(join(root, "apps", app, "package.json"), JSON.stringify({ scripts }));
  }
  return { root, logDir: join(root, "logs"), report: () => {} };
}

test("continues after failure, supports legacy script names, and preserves large stdout and stderr", (t) => {
  const options = fixture(t, { alpha: { typecheck: "tsc --noEmit" }, beta: { "type-check": "tsc --noEmit" } });
  const calls = [];
  const largeOutput = "x".repeat(2 * 1024 * 1024);
  const { results, exitCode } = typecheckApps({
    ...options,
    run(command, args, child) {
      calls.push([command, args, child.cwd]);
      if (calls.length === 1) {
        writeSync(child.stdio[1], largeOutput);
        writeSync(child.stdio[2], "\nLAST ERROR\n");
        return { status: 2 };
      }
      writeSync(child.stdio[1], "second app checked\n");
      return { status: 0 };
    },
  });
  assert.equal(exitCode, 1);
  assert.deepEqual(results.map((r) => r.status), [2, 0]);
  assert.deepEqual(calls.map((c) => c.slice(0, 2)), [["pnpm", ["run", "typecheck"]], ["pnpm", ["run", "type-check"]]]);
  assert.equal(readFileSync(results[0].log, "utf8"), `${largeOutput}\nLAST ERROR\n`);
  assert.equal(readFileSync(results[1].log, "utf8"), "second app checked\n");
  assert.deepEqual(JSON.parse(readFileSync(join(options.logDir, "summary.json"), "utf8")), results);
});

test("missing scripts are failures, not silent passes", (t) => {
  const options = fixture(t, { app: { build: "next build" } });
  const { results, exitCode } = typecheckApps({ ...options, run() { assert.fail("must not execute build"); } });
  assert.equal(exitCode, 1);
  assert.equal(results[0].reason, "missing_typecheck_script");
  assert.match(readFileSync(results[0].log, "utf8"), /NOT checked/);
});

test("a process launch failure does not prevent the next app from running", (t) => {
  const options = fixture(t, { alpha: { typecheck: "tsc" }, beta: { typecheck: "tsc" } });
  let count = 0;
  const { results, exitCode } = typecheckApps({ ...options, run() {
    return ++count === 1 ? { status: null, error: new Error("spawn pnpm ENOENT") } : { status: 0 };
  } });
  assert.equal(count, 2);
  assert.equal(exitCode, 1);
  assert.deepEqual(results.map((r) => r.status), [1, 0]);
  assert.match(readFileSync(results[0].log, "utf8"), /ENOENT/);
});

test("all passing packages succeed; an empty app scope fails", (t) => {
  const pass = fixture(t, { app: { typecheck: "tsc" } });
  assert.equal(typecheckApps({ ...pass, run: () => ({ status: 0 }) }).exitCode, 0);
  const empty = fixture(t, {});
  assert.equal(typecheckApps({ ...empty, run() { assert.fail("no apps"); } }).exitCode, 1);
});
