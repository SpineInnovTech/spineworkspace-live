import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const gate = fileURLToPath(new URL("./check-web-authority.sh", import.meta.url));
for (const stage of ["typecheck", "tests", "connector"]) {
  test(`Web ${stage} failure stops the actual authority gate`, () => {
    const directory = mkdtempSync(join(tmpdir(), "spine-web-authority-gate-"));
    try {
      const log = join(directory, "calls.log");
      writeFileSync(
        join(directory, "pnpm"),
        `#!/bin/sh
[ -z "\${DATABASE_URL+x}" ] || exit 91
case "$NODE_OPTIONS" in *--experimental-sqlite*) ;; *) exit 92 ;; esac
printf '%s\\n' "$*" >> "$WEB_GATE_TEST_LOG"
if [ "$WEB_GATE_TEST_STAGE" = typecheck ] && [ "$*" = "--filter @spineworkspace/web typecheck" ]; then exit 23; fi
if [ "$WEB_GATE_TEST_STAGE" = tests ]; then
  case "$*" in '--filter @spineworkspace/web exec vitest run '*) exit 29 ;; esac
fi
if [ "$WEB_GATE_TEST_STAGE" = connector ]; then
  case "$*" in '--filter @spineworkspace/one-access-connector exec vitest run '*) exit 31 ;; esac
fi
exit 0
`,
        { mode: 0o700 }
      );
      const result = spawnSync("/bin/bash", ["--noprofile", "--norc", gate], {
        timeout: 30000,
        encoding: "utf8",
        env: {
          PATH: directory + ":/usr/bin:/bin",
          WEB_GATE_TEST_LOG: log,
          WEB_GATE_TEST_STAGE: stage,
          DATABASE_URL: "must-not-reach-local-validation",
        },
      });
      assert.equal(
        result.status,
        stage === "typecheck" ? 23 : stage === "tests" ? 29 : 31,
        result.stderr || "gate swallowed the failure"
      );
      const calls = readFileSync(log, "utf8").trim().split("\n");
      assert.equal(calls[0], "--filter @spineworkspace/web typecheck");
      assert.equal(calls.length, stage === "typecheck" ? 1 : stage === "tests" ? 2 : 3);
      if (stage === "connector") {
        assert.equal(calls[2], "--filter @spineworkspace/one-access-connector exec vitest run lib/server/marketplace.test.ts");
      }
      if (stage === "tests") {
        assert.match(calls[1], /^--filter @spineworkspace\/web exec vitest run /);
        for (const suite of ["lib/auth/tenant-selection.test.ts", "lib/auth/post-auth-tenant-selection.test.ts", "lib/auth/complete-session-navigation.test.ts", "lib/server/gateway-transport.test.ts", "lib/projection-route-loader.test.ts", "app/api/auth/me/route.test.ts", "app/api/workbench/mcp-pool/tenant-selection.test.ts", "app/api/onboarding/start-workspace/tenant-selection.test.ts"]) {
          assert.ok(calls[1].split(" ").includes(suite), `${suite} must run in the hard gate`);
        }
      }
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
}

test("a missing required suite stops before Vitest can silently ignore its filter", () => {
  const directory = mkdtempSync(join(tmpdir(), "spine-web-missing-suite-"));
  try {
    const bin = join(directory, "bin");
    const scripts = join(directory, "scripts");
    const log = join(directory, "calls.log");
    mkdirSync(bin);
    mkdirSync(scripts);
    copyFileSync(gate, join(scripts, "check-web-authority.sh"));
    writeFileSync(join(bin, "pnpm"), '#!/bin/sh\nprintf \'%s\\n\' "$*" >> "$WEB_GATE_TEST_LOG"\n', {
      mode: 0o700,
    });
    const result = spawnSync("/bin/bash", ["--noprofile", "--norc", join(scripts, "check-web-authority.sh")], {
        timeout: 30000,
      encoding: "utf8",
      env: { PATH: bin + ":/usr/bin:/bin", WEB_GATE_TEST_LOG: log },
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Missing required Web authority suite:/);
    assert.deepEqual(readFileSync(log, "utf8").trim().split("\n"), [
      "--filter @spineworkspace/web typecheck",
    ]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
