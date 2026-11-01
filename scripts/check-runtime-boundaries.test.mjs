import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const gate = fileURLToPath(new URL("./check-runtime-boundaries.sh", import.meta.url));
const checks = ["govern", "hermes", "connector", "mcp-connector", "knowledge", "intelligence", "pipeline", "spine"]
  .map((service) => ({ service, step: "typecheck" }));
checks.push({ service: "knowledge", step: "test" });
for (const { service, step } of checks) {
  test(`${service} ${step} failure stops the actual runtime boundary gate`, () => {
    const directory = mkdtempSync(join(tmpdir(), "spine-runtime-types-"));
    try {
      const log = join(directory, "calls.log");
      writeFileSync(
        join(directory, "pnpm"),
        `#!/bin/sh
printf '%s\\n' "$*" >> "$GATE_TEST_LOG"
if [ "$*" = "--filter @spineworkspace/$GATE_TEST_SERVICE $GATE_TEST_STEP" ]; then exit 23; fi
exit 0
`,
        { mode: 0o700 }
      );
      // Fail at the requested real command without executing runtime code.
      // Any swallowed failure reaches this sentinel and fails differently.
      writeFileSync(join(directory, "node"), "#!/bin/sh\nexit 97\n", { mode: 0o700 });
      const result = spawnSync("/bin/bash", [gate], {
        env: { PATH: directory + ":/usr/bin:/bin", GATE_TEST_LOG: log, GATE_TEST_SERVICE: service, GATE_TEST_STEP: step },
        encoding: "utf8",
      });
      assert.equal(result.status, 23, result.stderr || "runtime gate failure was swallowed");
      const calls = readFileSync(log, "utf8").trim().split("\n");
      assert.equal(calls.at(-1), `--filter @spineworkspace/${service} ${step}`);
      assert.ok(
        calls.slice(0, -1).every((call) => call.endsWith(" typecheck") || call.endsWith(" build")),
        "unexpected tests ran before the failure boundary"
      );
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
}

for (const failure of ["tests", "missing-suite"]) {
  test(`Loader ${failure} failure stops the actual runtime boundary gate`, () => {
    const directory = mkdtempSync(join(tmpdir(), "spine-loader-gate-"));
    try {
      const log = join(directory, "calls.log");
      writeFileSync(join(directory, "pnpm"), `#!/bin/sh
printf '%s\\n' "$*" >> "$GATE_TEST_LOG"
case "$*" in '--filter ./services/loader exec vitest run '*) exit 23 ;; esac
exit 0
`, { mode: 0o700 });
      writeFileSync(join(directory, "node"), "#!/bin/sh\nexit 97\n", { mode: 0o700 });
      let script = gate;
      if (failure === "missing-suite") {
        mkdirSync(join(directory, "scripts"));
        script = join(directory, "scripts/check-runtime-boundaries.sh");
        copyFileSync(gate, script);
      }
      const result = spawnSync("/bin/bash", [script], {
        env: { PATH: directory + ":/usr/bin:/bin", GATE_TEST_LOG: log },
        encoding: "utf8",
      });
      assert.equal(result.status, failure === "tests" ? 23 : 1, result.stderr);
      const calls = readFileSync(log, "utf8").trim().split("\n");
      if (failure === "tests") {
        assert.match(calls.at(-1), /^--filter \.\/services\/loader exec vitest run /);
      } else {
        assert.match(result.stderr, /Missing required Loader boundary suite:/);
        assert.equal(calls.at(-1), "--filter @spineworkspace/knowledge test");
      }
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
}

for (const failure of ["tests", "missing-suite"]) {
  test(`Gateway ${failure} failure stops the actual runtime boundary gate`, () => {
    const directory = mkdtempSync(join(tmpdir(), "spine-gateway-gate-"));
    try {
      const log = join(directory, "calls.log");
      writeFileSync(join(directory, "pnpm"), `#!/bin/sh
printf '%s\\n' "$*" >> "$GATE_TEST_LOG"
case "$*" in '--filter @spineworkspace/gateway exec vitest run '*) exit 23 ;; esac
exit 0
`, { mode: 0o700 });
      // Prior runtime commands pass without executing any application code.
      writeFileSync(join(directory, "node"), "#!/bin/sh\nexit 0\n", { mode: 0o700 });
      let script = gate;
      if (failure === "missing-suite") {
        mkdirSync(join(directory, "scripts"));
        script = join(directory, "scripts/check-runtime-boundaries.sh");
        copyFileSync(gate, script);
        const source = readFileSync(gate, "utf8");
        for (const [array, service] of [["loader_tests", "loader"], ["gateway_tests", "gateway"]]) {
          const paths = source.match(new RegExp(`${array}=\\(([\\s\\S]*?)\\n\\)`))?.[1].match(/src\/[\w./-]+\.test\.ts/g) ?? [];
          for (const path of paths) {
            if (path === "src/projection-canvas-membership.test.ts") continue;
            const fullPath = join(directory, "services", service, path);
            mkdirSync(join(fullPath, ".."), { recursive: true });
            writeFileSync(fullPath, "// Presence fixture only: no runtime tests execute.\n");
          }
        }
      }
      const result = spawnSync("/bin/bash", [script], {
        env: { PATH: directory + ":/usr/bin:/bin", GATE_TEST_LOG: log },
        encoding: "utf8",
      });
      assert.equal(result.status, failure === "tests" ? 23 : 1, result.stderr);
      const calls = readFileSync(log, "utf8").trim().split("\n");
      if (failure === "tests") {
        assert.match(calls.at(-1), /^--filter @spineworkspace\/gateway exec vitest run /);
        for (const suite of ["request-authority", "auth-me-membership", "auth-tenant-selection", "projection-canvas-membership", "projection-canvas-scope", "spine-canvas-rpc"]) {
          assert.ok(calls.at(-1).split(" ").includes(`src/${suite}.test.ts`), `${suite} must run in the hard gate`);
        }
      } else {
        assert.match(result.stderr, /Missing required Gateway boundary suite: src\/projection-canvas-membership.test.ts/);
        assert.ok(!calls.some((call) => call.startsWith("--filter @spineworkspace/gateway exec vitest run")));
      }
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
}
