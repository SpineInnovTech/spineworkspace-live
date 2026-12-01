#!/usr/bin/env node
/**
 * Backend-authority contract parity validator across spineworkspace-live:
 * - packages/contracts/src/platform-runtime/index.ts (canonical SSOT)
 * - services/gateway/src/platform-closure-routes.ts (closure + pairing routes)
 * - services/projection/src/context-bundle.ts (Context Bundle contract)
 * - apps/platform/app/api/v1/platform/runtime/route.ts
 * - apps/admin/src/app/api/console/[...path]/route.ts
 * - apps/agentic-home/src/app/api/v1/platform/runtime/route.ts
 * - Companion checkout SpinePlatform-Figma-Wire/src/lib/platform-runtime.ts (if present)
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

function extractStringConst(source, name) {
  const match = source.match(
    new RegExp(`export\\s+const\\s+${name}\\s*=\\s*["']([^"']+)["']`)
  );
  return match ? match[1] : null;
}

export function checkBackendFrontendSync({
  root = ROOT,
  frontendDir = resolve(ROOT, "..", "SpinePlatform-Figma-Wire"),
} = {}) {
  const problems = [];
  const notes = [];

  const requiredFiles = [
    ["shared platform-runtime contract", join(root, "packages/contracts/src/platform-runtime/index.ts")],
    ["Gateway platform closure routes", join(root, "services/gateway/src/platform-closure-routes.ts")],
    ["Projection Context Bundle assembler", join(root, "services/projection/src/context-bundle.ts")],
    ["apps/platform runtime route", join(root, "apps/platform/app/api/v1/platform/runtime/route.ts")],
    ["apps/admin runtime helper", join(root, "apps/admin/src/lib/estate/monitor-runtime.ts")],
    ["apps/admin runtime route", join(root, "apps/admin/src/app/api/console/[...path]/route.ts")],
    ["apps/agentic-home runtime route", join(root, "apps/agentic-home/src/app/api/v1/platform/runtime/route.ts")],
    ["apps/agentic-home runtime helper", join(root, "apps/agentic-home/src/lib/runtime.ts")],
    ["dev verification bootstrap script", join(root, "scripts/bootstrap/seed-verification-account.mjs")],
    ["frontend pairing manifest", join(root, "contracts/frontend-pairing/environments/spine-platform-figma-wire.json")],
  ];

  for (const [label, filePath] of requiredFiles) {
    if (!existsSync(filePath)) {
      problems.push(`Missing required backend contract file (${label}): ${filePath}`);
    }
  }
  if (problems.length > 0) return { ok: false, problems, notes };

  const sharedContract = readFileSync(requiredFiles[0][1], "utf8");
  const gatewayClosure = readFileSync(requiredFiles[1][1], "utf8");
  const platformRoute = readFileSync(requiredFiles[3][1], "utf8");
  const adminLib = readFileSync(requiredFiles[4][1], "utf8");
  const adminRoute = readFileSync(requiredFiles[5][1], "utf8");
  const agenticRoute = readFileSync(requiredFiles[6][1], "utf8");
  const agenticLib = readFileSync(requiredFiles[7][1], "utf8");
  const manifest = JSON.parse(readFileSync(requiredFiles[9][1], "utf8"));

  const contractVersion = extractStringConst(sharedContract, "PLATFORM_RUNTIME_CONTRACT_VERSION");
  const marketplaceRepo = extractStringConst(sharedContract, "SPINE_MARKETPLACE_REPO_URL");
  const adminVersion = extractStringConst(adminLib, "PLATFORM_RUNTIME_CONTRACT_VERSION");
  const agenticVersion = extractStringConst(agenticLib, "PLATFORM_RUNTIME_CONTRACT_VERSION");

  if (!contractVersion) {
    problems.push("packages/contracts/src/platform-runtime/index.ts missing PLATFORM_RUNTIME_CONTRACT_VERSION");
  }
  if (!platformRoute.includes("@spineworkspace/contracts/platform-runtime")) {
    problems.push("apps/platform runtime route must import @spineworkspace/contracts/platform-runtime");
  }
  if (!gatewayClosure.includes("@spineworkspace/contracts/platform-runtime")) {
    problems.push("services/gateway closure routes must import @spineworkspace/contracts/platform-runtime");
  }
  if (adminVersion !== contractVersion) {
    problems.push(`apps/admin runtime version (${adminVersion}) != shared contract (${contractVersion})`);
  }
  if (agenticVersion !== contractVersion) {
    problems.push(`apps/agentic-home runtime version (${agenticVersion}) != shared contract (${contractVersion})`);
  }
  if (contractVersion !== manifest.platform?.runtimeProjectionContract) {
    problems.push(
      `Pairing manifest runtimeProjectionContract (${manifest.platform?.runtimeProjectionContract}) != shared contract (${contractVersion})`
    );
  }
  if (marketplaceRepo !== manifest.repository?.companionCatalog) {
    problems.push(
      `Shared SPINE_MARKETPLACE_REPO_URL (${marketplaceRepo}) != pairing manifest (${manifest.repository?.companionCatalog})`
    );
  }
  if (!platformRoute.includes("revision: syncRevision")) {
    problems.push("apps/platform runtime route must emit sync.revision");
  }
  if (!adminRoute.includes('segments[0] === "runtime"')) {
    problems.push("apps/admin must serve GET /api/console/runtime");
  }
  if (!agenticRoute.includes("/api/v1/workbench/actor")) {
    problems.push("apps/agentic-home runtime route must verify Gateway actor authority");
  }

  // Guard: never allow hardcoded demo password strings in backend source files.
  const forbiddenSecretLiteral = ["demo", "@123"].join("");
  for (const [label, filePath] of requiredFiles) {
    const content = readFileSync(filePath, "utf8");
    if (content.includes(forbiddenSecretLiteral)) {
      problems.push(`Hardcoded credential literal detected in ${label} (${filePath})`);
    }
  }

  if (existsSync(frontendDir)) {
    const frontendRuntimePath = join(frontendDir, "src/lib/platform-runtime.ts");
    if (existsSync(frontendRuntimePath)) {
      const frontendRuntime = readFileSync(frontendRuntimePath, "utf8");
      const frontendVersion = extractStringConst(
        frontendRuntime,
        "PLATFORM_RUNTIME_CONTRACT_VERSION"
      );
      const frontendMarketplaceRepo = extractStringConst(
        frontendRuntime,
        "SPINE_MARKETPLACE_REPO_URL"
      );
      if (frontendVersion !== contractVersion) {
        problems.push(
          `Contract version drift: shared=${contractVersion} vs SpinePlatform-Figma-Wire=${frontendVersion}`
        );
      }
      if (frontendMarketplaceRepo !== marketplaceRepo) {
        problems.push(
          `Marketplace repo drift: shared=${marketplaceRepo} vs SpinePlatform-Figma-Wire=${frontendMarketplaceRepo}`
        );
      }
      notes.push(`Verified contract parity with companion repo ${frontendDir}`);
    }
  }

  return { ok: problems.length === 0, problems, notes, contractVersion };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = checkBackendFrontendSync();
  for (const note of result.notes) console.log(`info: ${note}`);
  if (!result.ok) {
    for (const problem of result.problems) console.error(`FAIL: ${problem}`);
    process.exit(1);
  }
  console.log(`OK: Backend Pure Platform runtime contracts match across all 4 focus apps (${result.contractVersion})`);
}
