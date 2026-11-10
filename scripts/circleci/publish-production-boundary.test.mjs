import assert from "node:assert/strict";
import test from "node:test";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const cases = [
  { script: "publish-surface.sh", component: "services", target: "signals" },
  { script: "publish-surface.sh", component: "gateway", target: "gateway" },
  { script: "publish-surface.sh", component: "pages", target: "web" },
  { script: "publish-surface.sh", component: "pages", target: "marketing" },
  { script: "publish-target.sh", target: "signals" },
  { script: "publish-target.sh", target: "gateway" },
  { script: "publish-target.sh", target: "web" },
  { script: "publish-target.sh", target: "marketing" },
];

function runPublisher(subject, environment, dryRun) {
  const root = mkdtempSync(join(tmpdir(), "spine-publish-boundary-"));
  try {
    const scripts = join(root, "scripts/circleci");
    const bin = join(root, "bin");
    const calls = join(root, "calls.log");
    mkdirSync(scripts, { recursive: true });
    mkdirSync(bin);
    for (const name of [subject.script, "publish-frontend.sh"]) {
      copyFileSync(new URL(name, import.meta.url), join(scripts, name));
    }
    // Execute the actual shell entrypoints; every external operation is a stub.
    // The environment is constructed from scratch so no real credential flows in.
    for (const command of ["pnpm", "node", "curl", "git"]) {
      writeFileSync(
        join(bin, command),
        `#!/bin/sh\nprintf '%s\\n' '${command} '"$*" >> "$PUBLISH_BOUNDARY_CALLS"\n`,
        { mode: 0o700 }
      );
    }
    // The legacy dry-run branch removes a fixed /tmp marker. Keep the test
    // isolated from any other release process using that marker.
    writeFileSync(join(bin, "rm"), "#!/bin/sh\nexit 0\n", { mode: 0o700 });
    const result = spawnSync(
      "/bin/bash",
      [
        "--noprofile", "--norc",
        join(scripts, subject.script),
        ...(subject.script === "publish-target.sh" ? [subject.target, environment, dryRun] : []),
      ],
      {
        timeout: 30000,
        cwd: root,
        encoding: "utf8",
        env: {
          PATH: bin + ":/usr/bin:/bin",
          PUBLISH_BOUNDARY_CALLS: calls,
          COMPONENT: subject.component || "",
          SERVICE: subject.target,
          PAGES_TARGET: subject.target,
          ENVIRONMENT: environment,
          DRY_RUN: dryRun,
          // These were sufficient to bypass the required production gates.
          CONFIRM_PRODUCTION: "true",
          CIRCLE_BRANCH: "main",
          TEST_RELEASE_EVIDENCE: "reviewed-test-receipt.json",
          CI: "true",
        },
      }
    );
    return {
      ...result,
      calls: existsSync(calls) ? readFileSync(calls, "utf8").trim().split("\n") : [],
    };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

for (const subject of cases) {
  const name = `${subject.script} ${subject.target}`;
  test(`${name} rejects live production before external calls despite confirmation/evidence`, () => {
    const result = runPublisher(subject, "prod", "false");
    assert.notEqual(result.status, 0, "generic publisher accepted a live production deployment");
    assert.match(result.stderr, /scripts\/release\/circleci-production\.sh/);
    assert.deepEqual(result.calls, [], "a deployment, guard or network command ran before refusal");
  });

  for (const [environment, dryRun] of [
    ["test", "false"],
    ["test", "true"],
    ["prod", "true"],
  ]) {
    test(`${name} retains ${environment} ${dryRun === "true" ? "dry-run" : "live"} dispatch`, () => {
      const result = runPublisher(subject, environment, dryRun);
      assert.equal(result.status, 0, result.stderr);
      if (["web", "marketing"].includes(subject.target)) {
        assert.equal(result.calls.length, 1);
        assert.ok(
          result.calls[0].endsWith(
            `/scripts/circleci/publish-frontend.mjs ${subject.target} ${environment} ${dryRun}`
          )
        );
      } else {
        const command =
          `pnpm run release:deploy -- --environment ${environment} --service ${subject.target}` +
          (dryRun === "true" ? " --dry-run" : "") +
          (environment === "prod" ? " --confirm-production" : "");
        assert.ok(result.calls.includes(command), "expected release command did not execute");
        assert.equal(result.calls.filter((call) => call.startsWith("pnpm ")).length, 1);
      }
    });
  }
}

for (const subject of cases.filter(s => s.script === "publish-surface.sh")) {
  for (const dryRun of ["true", "false"]) {
    test(`legacy dev surface ${subject.target} preserves dry-run=${dryRun} or refuses an unmapped frontend`, () => {
      const result = runPublisher(subject, "dev", dryRun);
      if (subject.component === "pages") {
        assert.notEqual(result.status, 0);
        assert.match(result.stderr, /no explicit isolated Worker mapping/);
        assert.deepEqual(result.calls, []);
      } else {
        assert.equal(result.status, 0, result.stderr);
        assert.deepEqual(result.calls, [`node scripts/circleci/publish-dev.mjs ${subject.target} ${dryRun}`]);
      }
    });
  }
}
