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
checks.push(
  { service: "model-gateway", step: "exec tsc --noEmit" },
  { service: "model-gateway", step: "test" },
  { service: "knowledge", step: "test" }
);
const earlierModelChecks = new Set([
  "--filter @spineworkspace/model-gateway exec tsc --noEmit",
  "--filter @spineworkspace/model-gateway test",
]);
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
      writeFileSync(join(directory, "node"), "#!/bin/sh\ncase \"$*\" in '--test scripts/release/memory-review-binding.test.mjs'|'--test scripts/release/continuity-memory-binding.test.mjs') exit 0 ;; esac\nexit 97\n", { mode: 0o700 });
      const result = spawnSync("/bin/bash", ["--noprofile", "--norc", gate], {
        timeout: 30000,
        env: { PATH: directory + ":/usr/bin:/bin", GATE_TEST_LOG: log, GATE_TEST_SERVICE: service, GATE_TEST_STEP: step },
        encoding: "utf8",
      });
      assert.equal(result.status, 23, result.stderr || "runtime gate failure was swallowed");
      const calls = readFileSync(log, "utf8").trim().split("\n");
      assert.equal(calls.at(-1), `--filter @spineworkspace/${service} ${step}`);
      assert.ok(
        calls.slice(0, -1).every((call) => call.endsWith(" typecheck") || call.endsWith(" build") || earlierModelChecks.has(call)),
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
      writeFileSync(join(directory, "node"), "#!/bin/sh\ncase \"$*\" in '--test scripts/release/memory-review-binding.test.mjs'|'--test scripts/release/continuity-memory-binding.test.mjs') exit 0 ;; esac\nexit 97\n", { mode: 0o700 });
      let script = gate;
      if (failure === "missing-suite") {
        mkdirSync(join(directory, "scripts", "validate"), { recursive: true });
        script = join(directory, "scripts/validate/check-runtime-boundaries.sh");
        copyFileSync(gate, script);
      }
      const result = spawnSync("/bin/bash", ["--noprofile", "--norc", script], {
        timeout: 30000,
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
        mkdirSync(join(directory, "scripts", "validate"), { recursive: true });
        script = join(directory, "scripts/validate/check-runtime-boundaries.sh");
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
      const result = spawnSync("/bin/bash", ["--noprofile", "--norc", script], {
        timeout: 30000,
        env: { PATH: directory + ":/usr/bin:/bin", GATE_TEST_LOG: log },
        encoding: "utf8",
      });
      assert.equal(result.status, failure === "tests" ? 23 : 1, result.stderr);
      const calls = readFileSync(log, "utf8").trim().split("\n");
      if (failure === "tests") {
        assert.match(calls.at(-1), /^--filter @spineworkspace\/gateway exec vitest run /);
        for (const suite of ["identity-principal", "request-authority", "auth-me-membership", "auth-tenant-selection", "projection-canvas-membership", "projection-canvas-scope", "spine-canvas-rpc", "universal-entry", "universal-entry-gateway", "tenant-membership-sync"]) {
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

for (const failure of ["tests", "missing-suite"]) {
  test(`shared tenant membership ${failure} stops the actual runtime boundary gate`, () => {
    const directory = mkdtempSync(join(tmpdir(), "spine-types-membership-gate-"));
    try {
      const bin = join(directory, "bin");
      const log = join(directory, "calls.log");
      const script = join(directory, "scripts/validate/check-runtime-boundaries.sh");
      mkdirSync(bin);
      mkdirSync(join(directory, "scripts", "validate"), { recursive: true });
      copyFileSync(gate, script);
      writeFileSync(join(bin, "pnpm"), `#!/bin/sh
printf '%s\\n' "$*" >> "$GATE_TEST_LOG"
case "$*" in '--filter @spineworkspace/types exec vitest run '*) exit 31 ;; esac
exit 0
`, { mode: 0o700 });
      writeFileSync(join(bin, "node"), "#!/bin/sh\nexit 0\n", { mode: 0o700 });
      const source = readFileSync(gate, "utf8");
      const required = ["packages/types/src/neon-auth.test.ts"];
      if (failure === "tests") required.push("packages/types/src/tenant-membership.test.ts");
      for (const [array, service] of [["loader_tests", "loader"], ["gateway_tests", "gateway"]]) {
        const paths = source.match(new RegExp(`${array}=\\(([\\s\\S]*?)\\n\\)`))?.[1].match(/src\/[\w./-]+\.test\.ts/g) ?? [];
        required.push(...paths.map((path) => `services/${service}/${path}`));
      }
      for (const relative of required) {
        const fullPath = join(directory, relative);
        mkdirSync(join(fullPath, ".."), { recursive: true });
        writeFileSync(fullPath, "// Presence fixture only: no runtime tests execute.\n");
      }
      const result = spawnSync("/bin/bash", ["--noprofile", "--norc", script], {
        timeout: 30000,
        env: { PATH: bin + ":/usr/bin:/bin", GATE_TEST_LOG: log },
        encoding: "utf8",
      });
      assert.equal(result.status, failure === "tests" ? 31 : 1, result.stderr);
      const calls = readFileSync(log, "utf8").trim().split("\n");
      if (failure === "tests") {
        assert.equal(calls.at(-1), "--filter @spineworkspace/types exec vitest run src/neon-auth.test.ts src/tenant-membership.test.ts");
      } else {
        assert.match(result.stderr, /Missing required tenant membership boundary suite/);
        assert.ok(!calls.some((call) => call.startsWith("--filter @spineworkspace/types exec vitest run")));
      }
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
}
