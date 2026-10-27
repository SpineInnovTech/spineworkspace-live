import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { parse } from "yaml";

const config = parse(readFileSync(new URL("../../.circleci/config.yml", import.meta.url), "utf8"));
for (const name of [
  "Architecture boundaries (hard gate)",
  "Governed execution chain (hard gate)",
  "Evidence integrity (hard gate)",
  "Runtime identity and continuity (hard gate)",
  "Web authority and verified outcomes (hard gate)",
  "Signals authority and delivery (hard gate)",
]) {
  test(`${name} propagates command failure to CircleCI`, () => {
    const step = config.jobs.gate.steps.find((entry) => entry.run?.name === name);
    assert.ok(step, "required automatic gate is missing");
    const directory = mkdtempSync(join(tmpdir(), "spine-required-gate-"));
    try {
      // Run the actual configured shell body under CircleCI's failure semantics.
      // Stubs only return failure; no CI command or repository mutation executes.
      for (const command of ["node", "pnpm", "bash"]) {
        writeFileSync(join(directory, command), "#!/bin/sh\nexit 23\n", { mode: 0o700 });
      }
      const result = spawnSync("/bin/bash", ["-eo", "pipefail", "-c", step.run.command], {
        env: { PATH: directory },
        encoding: "utf8",
      });
      assert.equal(result.status, 23, result.stderr || "gate swallowed its failing command");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
}
