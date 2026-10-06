/**
 * F1 bootstrap — compile platform YAML slice to effective-config artifacts.
 * Full pipeline: packages/config-fabric (planned). See CONFIGURATION-FABRIC-IMPLEMENTATION-PLAN.md.
 */
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import {
  resolvePlatformConfiguration,
  toDeploymentEnvVars,
} from "@spineworkspace/config";

const COMPILER_VERSION = "fabric-bootstrap-0.1.0";
const OUT_DIR = join(process.cwd(), ".fabric", "effective-config");

function gitSha(): string | undefined {
  try {
    return execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
  } catch {
    return undefined;
  }
}

function main(): void {
  const spineEnv = process.env.SPINE_ENV ?? process.argv.find((a) => a.startsWith("--env="))?.slice(6) ?? "test";
  process.env.SPINE_ENV = spineEnv;

  const resolved = resolvePlatformConfiguration({ spineEnv });
  const deploymentVars = toDeploymentEnvVars(resolved);

  const effectiveConfig = {
    effective: resolved.effective,
    deploymentVars,
    layers: resolved.layers,
    bootstrap: resolved.bootstrap,
  };

  const serialized = JSON.stringify(effectiveConfig, null, 2);
  const configSha = createHash("sha256").update(serialized).digest("hex");

  const provenance = {
    codeSha: gitSha(),
    configSha,
    compilerVersion: COMPILER_VERSION,
    environment: spineEnv,
    layers: resolved.layers,
  };

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, "effective-config.json"), serialized);
  writeFileSync(join(OUT_DIR, "provenance.json"), JSON.stringify(provenance, null, 2));
  writeFileSync(
    join(OUT_DIR, "services.json"),
    JSON.stringify(resolved.effective.services ?? {}, null, 2)
  );
  writeFileSync(
    join(OUT_DIR, "validation-report.json"),
    JSON.stringify(
      {
        status: "bootstrap",
        message: "F1 slice only — no kind validation or equivalence gate yet",
        spineEnv,
      },
      null,
      2
    )
  );

  console.log(`fabric:compile ok env=${spineEnv} configSha=${configSha.slice(0, 12)}… → ${OUT_DIR}`);
}

main();
