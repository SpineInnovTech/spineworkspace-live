#!/usr/bin/env node
/**
 * Fail-closed gate: Edge/runtime marketing modules must not embed spineworkspace.com URLs.
 * SSOT lives in config/*.yaml; Edge reads process.env via runtime-url-bindings.ts (fallback defaults only).
 */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** No https://*.spineworkspace.com literals — imports env bindings only. */
const STRICT_RELATIVE_PATHS = [
  "apps/marketing/lib/workspace-lenses.ts",
  "apps/marketing/proxy.ts",
];

const URL_LITERAL_RE = /https?:\/\/[a-z0-9][a-z0-9.-]*\.spineworkspace\.com/gi;

export async function checkGovernedUrlLiterals(root = repositoryRoot) {
  const violations = [];

  for (const relative of STRICT_RELATIVE_PATHS) {
    const absolute = path.join(root, relative);
    let source;
    try {
      source = await readFile(absolute, "utf8");
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") continue;
      violations.push(
        `${relative}: unreadable (${error instanceof Error ? error.message : String(error)})`
      );
      continue;
    }

    const lines = source.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const trimmed = line.trim();
      if (trimmed.startsWith("//") || trimmed.startsWith("*")) continue;

      const matches = line.match(URL_LITERAL_RE);
      if (matches) {
        for (const match of matches) {
          violations.push(`${relative}:${i + 1}: governed surface must not embed ${match}`);
        }
      }
    }
  }

  return violations;
}

async function main() {
  const violations = await checkGovernedUrlLiterals();
  if (violations.length > 0) {
    console.error("check-governed-url-literals — FAIL");
    for (const v of violations) {
      console.error(`  ${v}`);
    }
    process.exit(1);
  }
  console.log("check-governed-url-literals — OK");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
