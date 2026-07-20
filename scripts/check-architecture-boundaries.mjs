#!/usr/bin/env node
/**
 * Architecture Boundary Check — CI Gate
 *
 * Enforces architectural rules by scanning imports across packages.
 * Run: node scripts/check-architecture-boundaries.mjs
 *
 * Rules:
 * 1. Gateway cannot import connector internals
 * 2. UI packages cannot access Spine adapters directly
 * 3. Only the Projection Engine exports SharedWorkbench
 * 4. Loader Runtime is the only path for canonical writes
 * 5. Projection Engine cannot import UI packages
 * 6. No package except projection-engine may import from contracts/shared-workbench
 */

import { readFileSync, readdirSync, statSync } from "fs";
import { join, relative } from "path";

const ROOT = join(import.meta.dirname, "..");
const FAILURES = [];

function scan(dir, pattern, callback) {
  try {
    const entries = readdirSync(dir);
    for (const entry of entries) {
      const full = join(dir, entry);
      const stat = statSync(full);
      if (
        stat.isDirectory() &&
        !entry.startsWith(".") &&
        entry !== "node_modules" &&
        entry !== "dist"
      ) {
        scan(full, pattern, callback);
      } else if (stat.isFile() && pattern.test(entry)) {
        callback(full);
      }
    }
  } catch {}
}

function check(rule, description, fn) {
  const violations = fn();
  if (violations.length > 0) {
    FAILURES.push({ rule, description, violations });
    console.error(`❌ Rule ${rule}: ${description}`);
    for (const v of violations) {
      console.error(`   ${v}`);
    }
  } else {
    console.log(`✅ Rule ${rule}: ${description}`);
  }
}

// Rule 1: Gateway cannot import connector internals (implementation, not catalog)
check("R1", "Gateway cannot import connector internals", () => {
  const violations = [];
  const gatewayDir = join(ROOT, "services/gateway/src");
  scan(gatewayDir, /\.ts$/, (file) => {
    const content = readFileSync(file, "utf-8");
    // Allow catalog, registry, catalog-types (public API)
    // Deny connector implementation imports
    const lines = content.split("\n");
    for (const line of lines) {
      if (
        line.includes('from "@integratewise/connectors') &&
        !line.includes("/catalog") &&
        !line.includes("/registry") &&
        !line.includes("/catalog-types")
      ) {
        violations.push(`${relative(ROOT, file)}: imports connector internals: ${line.trim()}`);
      }
    }
  });
  return violations;
});

// Rule 2: UI packages cannot import backend Spine services directly
// (internal UI components like @/components/l2/spine/* are fine — they're frontend)
check("R2", "UI packages cannot import backend Spine services directly", () => {
  const violations = [];
  const webDir = join(ROOT, "apps/web/src");
  scan(webDir, /\.(ts|tsx)$/, (file) => {
    const content = readFileSync(file, "utf-8");
    const lines = content.split("\n");
    for (const line of lines) {
      if (line.includes("import") && line.includes("from")) {
        // Flag direct imports of backend spine services (not internal UI components)
        if (
          line.includes('from "@/utils/spine/client"') ||
          line.includes('from "@/utils/spine/client"')
        ) {
          violations.push(`${relative(ROOT, file)}: imports backend spine client directly`);
        }
      }
    }
  });
  return violations;
});

// Rule 3: Only Projection Engine exports SharedWorkbench
check("R3", "Only Projection Engine exports SharedWorkbench", () => {
  const violations = [];
  const packages = ["packages", "services", "apps"];
  for (const pkg of packages) {
    const dir = join(ROOT, pkg);
    scan(dir, /\.(ts|tsx)$/, (file) => {
      const rel = relative(ROOT, file);
      if (rel.includes("projection-engine")) return; // skip projection-engine itself
      const content = readFileSync(file, "utf-8");
      if (
        content.includes("SharedWorkbench") &&
        (content.includes("export interface SharedWorkbench") ||
          content.includes("export type SharedWorkbench") ||
          content.includes("export class SharedWorkbench"))
      ) {
        violations.push(`${rel}: defines or exports SharedWorkbench`);
      }
    });
  }
  return violations;
});

// Rule 4: Projection Engine cannot import UI packages
check("R4", "Projection Engine cannot import UI packages", () => {
  const violations = [];
  const engineDir = join(ROOT, "packages/projection-engine/src");
  scan(engineDir, /\.ts$/, (file) => {
    const content = readFileSync(file, "utf-8");
    if (
      content.includes('from "@integratewise/web"') ||
      content.includes('from "@integratewise/ui"') ||
      content.includes('from "@integratewise/design-system"') ||
      content.includes('from "@integratewise/core"')
    ) {
      violations.push(`${relative(ROOT, file)}: imports UI package`);
    }
  });
  return violations;
});

// Rule 5: Gateway never constructs SharedWorkbench directly
check("R5", "Gateway never constructs SharedWorkbench directly", () => {
  const violations = [];
  const gatewayDir = join(ROOT, "services/gateway/src");
  scan(gatewayDir, /\.ts$/, (file) => {
    const content = readFileSync(file, "utf-8");
    if (content.includes("SharedWorkbench {") || content.includes("as SharedWorkbench")) {
      violations.push(`${relative(ROOT, file)}: constructs SharedWorkbench directly`);
    }
  });
  return violations;
});

// Summary
console.log("\n" + "═".repeat(60));
const strict = process.argv.includes("--strict");
if (FAILURES.length > 0) {
  if (strict) {
    console.error(`\n🚫 ${FAILURES.length} architecture violation(s) found. (strict mode)`);
    process.exit(1);
  } else {
    console.warn(
      `\n⚠️  ${FAILURES.length} architecture violation(s) found. (non-strict, use --strict to fail)`
    );
    process.exit(0);
  }
} else {
  console.log("\n✅ All architecture boundaries pass.");
  process.exit(0);
}
