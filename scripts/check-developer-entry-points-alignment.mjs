#!/usr/bin/env node
/**
 * G-23 / URL-P2-A: runtime code must not treat infrastructure/config as authority.
 * @see docs/canon/DEVELOPER-ENTRY-POINTS.md
 */

import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { checkDeveloperEntryPointsAlignment } from "./lib/developer-entry-points-alignment-lib.mjs";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export async function runDeveloperEntryPointsAlignmentCheck(root = repositoryRoot) {
  return checkDeveloperEntryPointsAlignment(root);
}

async function main() {
  const violations = await runDeveloperEntryPointsAlignmentCheck();
  if (violations.length > 0) {
    console.error("check-developer-entry-points-alignment — FAIL");
    for (const v of violations) {
      console.error(`  ${v}`);
    }
    process.exit(1);
  }
  console.log("check-developer-entry-points-alignment — OK");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
