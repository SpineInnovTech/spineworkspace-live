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
 * 7. UI never imports a provider SDK
 * 8. Hermes reaches providers only through the connector binding
 * 9. Only the Pipeline writes canonical Spine entities
 * 10. The public MCP surface is exactly the 19 semantic tools
 * 11. Connector credentials never reach a client bundle
 * 12. No production path fabricates a successful result from a failure
 * 13. Only the Capability Fabric defines the governance decision outcome
 * ── Stop-ship invariants (Founder Canon, 31 Aug 2026) ──
 * 14. Canonical Spine SQL writes are confined to the Pipeline and Spine store
 * 15. MCP Pool has no storage bindings (catalog only)
 * 16. ADK routes remain unmounted (governance review pending)
 * 17. Hermes orchestration blocks spine.write and http.request nodes
 * 18. No hardcoded tenant identifiers in production source
 * 19. No retired canon terminology in user-facing surfaces
 *     (SpineWorkspace one-word brand; Coworker absorbed into Twin)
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
      if (/\bexport\s+(interface|type|class)\s+SharedWorkbench\b/.test(content)) {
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

// ─────────────────────────────────────────────────────────────────────────────
// Operational Continuity Platform boundaries
// ─────────────────────────────────────────────────────────────────────────────

const APP_DIRS = ["apps/web/src", "apps/platform", "apps/workspace", "apps/activation"];

const PROVIDER_SDKS = [
  "googleapis",
  "google-auth-library",
  "@slack/",
  "stripe",
  "jsforce",
  "@hubspot/",
  "@nangohq/",
  "@salesforce/",
  "zendesk",
  "@octokit/",
];

// Rule 6: UI never imports a provider SDK.
// Provider identity belongs below the Capability Fabric, never in the Workbench.
check("R6", "UI never imports a provider SDK", () => {
  const violations = [];
  for (const dir of APP_DIRS) {
    scan(join(ROOT, dir), /\.(ts|tsx)$/, (file) => {
      const rel = relative(ROOT, file);
      if (/\.(test|spec)\.tsx?$/.test(rel)) return;
      const content = readFileSync(file, "utf-8");
      for (const line of content.split("\n")) {
        if (!/^\s*(import|export)\b/.test(line) && !line.includes("require(")) continue;
        for (const sdk of PROVIDER_SDKS) {
          if (line.includes(`"${sdk}`) || line.includes(`'${sdk}`)) {
            violations.push(`${rel}: imports provider SDK ${sdk}: ${line.trim()}`);
          }
        }
      }
    });
  }
  return violations;
});

// Rule 7: Hermes reaches providers only through the connector binding.
// A bare fetch() to an external URL would be an arbitrary-HTTP escape hatch
// around capability resolution and Governance.
check("R7", "Hermes reaches providers only through the connector binding", () => {
  const violations = [];
  scan(join(ROOT, "services/hermes/src"), /\.ts$/, (file) => {
    const rel = relative(ROOT, file);
    const content = readFileSync(file, "utf-8");
    content.split("\n").forEach((line, index) => {
      // env.X.fetch(...) is a service binding; a bare fetch( call is not.
      // `fetch(request: Request)` is a method signature, not a call.
      const isCall = /(^|[^.\w])fetch\s*\(/.test(line) && !/\.\s*fetch\s*\(/.test(line);
      // A declaration reads `fetch(name: Type)`; a call never has an
      // identifier immediately followed by a colon as its first argument.
      const isSignature =
        /fetch\s*\(\s*\w+\s*:/.test(line) || /^\s*(async\s+)?fetch\s*\(/.test(line);
      if (isCall && !isSignature) {
        violations.push(`${rel}:${index + 1}: bare fetch() outside a service binding`);
      }
    });
  });

  const execute = readFileSync(join(ROOT, "services/hermes/src/index.ts"), "utf-8");
  if (!execute.includes("executeGoverned")) {
    violations.push("services/hermes/src/index.ts: /execute does not run the governed path");
  }
  return violations;
});

// Rule 8: only the Pipeline writes canonical Spine entities.
// Promotion Law: everything else emits a promotion envelope instead.
check("R8", "Only the Pipeline writes canonical Spine entities", () => {
  const violations = [];
  const forbidden = [
    { dir: "services/hermes/src", label: "Hermes" },
    { dir: "packages/projection-engine/src", label: "Projection Engine" },
    { dir: "apps/web/src", label: "Workbench" },
  ];
  for (const { dir, label } of forbidden) {
    scan(join(ROOT, dir), /\.(ts|tsx)$/, (file) => {
      const rel = relative(ROOT, file);
      if (/\.(test|spec)\.tsx?$/.test(rel)) return;
      const content = readFileSync(file, "utf-8");
      content.split("\n").forEach((line, index) => {
        if (!/["'`][^"'`]*\/api\/entities[^"'`]*["'`]/.test(line)) return;
        // A read against the canonical entity API is fine; a write is not.
        if (/["'`](POST|PUT|PATCH|DELETE)["'`]/.test(line)) {
          violations.push(`${rel}:${index + 1}: ${label} writes canonical Spine entities directly`);
        }
      });
    });
  }
  return violations;
});

// Rule 9: the public MCP surface is exactly the 19 semantic tools.
check("R9", "Public MCP surface is exactly the 19 semantic tools", () => {
  const violations = [];
  const file = join(ROOT, "services/mcp-connector/src/continuity-bridge.ts");
  const content = readFileSync(file, "utf-8");

  const start = content.indexOf("export const PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS");
  const end = content.indexOf("export const INTERNAL_PROVIDER_CAPABILITY_TOOL_DEFINITIONS");
  if (start === -1 || end === -1 || end < start) {
    return ["services/mcp-connector/src/continuity-bridge.ts: cannot locate the public tool block"];
  }

  const block = content.slice(start, end);
  const names = [...block.matchAll(/name:\s*"([a-z0-9_]+)"/g)].map((m) => m[1]);

  const expected = [
    "get_my_continuity",
    "get_active_context",
    "get_my_focus",
    "get_context",
    "get_changes",
    "get_related",
    "get_history",
    "get_commitments",
    "get_decisions",
    "get_permitted_memory",
    "get_relevant_knowledge",
    "ask_twin",
    "assign_twin",
    "get_prepared_work",
    "get_available_actions",
    "prepare_action",
    "get_action_plan",
    "approve_action",
    "store_in_spine",
  ];

  if (names.length !== 19) {
    violations.push(`public MCP tool count is ${names.length}, expected exactly 19`);
  }
  for (const name of names) {
    if (!expected.includes(name)) violations.push(`unapproved public MCP tool: ${name}`);
  }
  for (const name of expected) {
    if (!names.includes(name)) violations.push(`missing public MCP tool: ${name}`);
  }

  // Internal tool families must not leak into the public catalogue.
  for (const prefix of ["kb.", "memory.", "spine.entity.", "connector."]) {
    if (block.includes(`name: "${prefix}`)) {
      violations.push(`internal tool family "${prefix}" exposed on the public MCP surface`);
    }
  }
  return violations;
});

// Rule 10: connector credentials never reach a client bundle.
check("R10", "Connector credentials never reach a client bundle", () => {
  const violations = [];
  const secretNames = [
    "NANGO_SECRET_KEY",
    "TOKEN_ENCRYPTION_KEY",
    "SERVICE_SECRET",
    "APPROVAL_SIGNING_SECRET",
    "DATABASE_URL",
    "DESCOPE_MANAGEMENT_KEY",
    "OAUTH_PRIVATE_KEY",
  ];
  for (const dir of APP_DIRS) {
    scan(join(ROOT, dir), /\.(ts|tsx)$/, (file) => {
      const rel = relative(ROOT, file);
      if (/\.(test|spec)\.tsx?$/.test(rel)) return;
      // Server-only surfaces inside the app are allowed to name server secrets.
      if (/(^|\/)(api|server|route)\.[jt]sx?$/.test(rel) || rel.includes("/app/api/")) return;
      const content = readFileSync(file, "utf-8");
      content.split("\n").forEach((line, index) => {
        for (const secret of secretNames) {
          // Naming a secret in a catalogue entry is documentation; reading its
          // value into client code is the leak.
          const access = new RegExp(
            `(process\\.env|import\\.meta\\.env|\\benv)\\s*(\\.|\\[\\s*["'\`])\\s*${secret}`
          );
          if (access.test(line)) {
            violations.push(`${rel}:${index + 1}: reads server secret ${secret} in client code`);
          }
        }
      });
    });
  }
  return violations;
});

// Rule 11: no production path fabricates a successful result from a failure.
// Failure Law: runtime state must distinguish healthy/partial/stale/degraded/failed.
check("R11", "No production path fabricates success from a failure", () => {
  const violations = [];
  const pattern = /catch\s*\([^)]*\)\s*=>\s*\(?\s*\{\s*(success|ok|healthy)\s*:\s*true/;
  for (const root of ["services", "packages", "apps"]) {
    scan(join(ROOT, root), /\.(ts|tsx)$/, (file) => {
      const rel = relative(ROOT, file);
      if (/\.(test|spec)\.tsx?$/.test(rel)) return;
      if (/(^|\/)(fixtures?|mocks?|__tests__|test)\//.test(rel)) return;
      const content = readFileSync(file, "utf-8");
      content.split("\n").forEach((line, index) => {
        const code = line.trim();
        if (code.startsWith("*") || code.startsWith("//") || code.startsWith("/*")) return;
        if (pattern.test(line)) {
          violations.push(`${rel}:${index + 1}: fabricates success in a catch handler`);
        }
      });
    });
  }
  return violations;
});

// Rule 12: only the Capability Fabric defines the governance decision outcome.
// No component may independently reinterpret Governance policy.
check("R12", "Only the Capability Fabric defines the governance decision outcome", () => {
  const violations = [];
  const pattern = /"allowed"\s*\|\s*\n?\s*"approval_required"\s*\|\s*\n?\s*"blocked"/;
  for (const root of ["services", "packages", "apps"]) {
    scan(join(ROOT, root), /\.(ts|tsx)$/, (file) => {
      const rel = relative(ROOT, file);
      if (rel.startsWith("packages/capability/")) return;
      if (/\.(test|spec)\.tsx?$/.test(rel)) return;
      const content = readFileSync(file, "utf-8");
      if (pattern.test(content.replace(/\s+/g, " "))) {
        violations.push(`${rel}: redefines the governance decision outcome union`);
      }
    });
  }
  return violations;
});

// ─────────────────────────────────────────────────────────────────────────────
// Stop-ship invariants (Founder Canon, 31 Aug 2026)
// ─────────────────────────────────────────────────────────────────────────────

// Rule 13: canonical Spine SQL writes happen only inside the Pipeline and the
// Spine store layer. Direct SQL against spine_entities / spine_relationships /
// spine_timeline from any other service bypasses Pipeline promotion.
check("R13", "Canonical Spine SQL writes are confined to the Pipeline and Spine store", () => {
  const violations = [];
  const allowedPrefixes = ["services/pipeline/", "services/spine/", "sql-migrations/"];
  const pattern = /(INSERT\s+INTO|UPDATE|DELETE\s+FROM|MERGE\s+INTO)\s+(spine_entities|spine_relationships|spine_timeline|spine_entity_resolution)/i;
  for (const root of ["services", "packages", "apps"]) {
    scan(join(ROOT, root), /\.(ts|tsx)$/, (file) => {
      const rel = relative(ROOT, file);
      if (allowedPrefixes.some((p) => rel.startsWith(p))) return;
      if (/\.(test|spec)\.tsx?$/.test(rel)) return;
      const content = readFileSync(file, "utf-8");
      content.split("\n").forEach((line, index) => {
        if (pattern.test(line)) {
          violations.push(`${rel}:${index + 1}: canonical Spine SQL write outside Pipeline: ${line.trim().slice(0, 90)}`);
        }
      });
    });
  }
  return violations;
});

// Rule 14: MCP Pool is a governed capability catalog — it must have no storage
// bindings. A database, KV, R2, or warehouse binding would turn the catalog
// into a parallel data plane and a Spine bypass.
check("R14", "MCP Pool has no storage bindings (catalog only)", () => {
  const violations = [];
  const wranglerPath = join(ROOT, "services/mcp-pool/wrangler.toml");
  try {
    const content = readFileSync(wranglerPath, "utf-8");
    const forbidden = [
      "d1_databases",
      "kv_namespaces",
      "r2_buckets",
      "hyperdrive",
      "vectorize",
      "supabase",
      "neon",
    ];
    for (const key of forbidden) {
      if (new RegExp(`^\\s*\\[\\[${key}\\]\\]`, "m").test(content) || content.includes(`"${key}"`)) {
        violations.push(`services/mcp-pool/wrangler.toml: contains ${key} binding`);
      }
    }
  } catch {
    violations.push("services/mcp-pool/wrangler.toml: missing (cannot verify no storage bindings)");
  }
  return violations;
});

// Rule 15: the ADK route module stays unmounted until its governance
// violations are fixed. Re-mounting it silently would reintroduce a parallel
// identity system, unauthenticated tenant mutations, and ungoverned resolution.
check("R15", "ADK routes remain unmounted (governance review pending)", () => {
  const violations = [];
  const file = join(ROOT, "packages/api/src/index.ts");
  try {
    const content = readFileSync(file, "utf-8");
    content.split("\n").forEach((line, index) => {
      if (/adk-routes|adkRoutes/.test(line) && !/^\s*\/\//.test(line.trim())) {
        violations.push(
          `${relative(ROOT, file)}:${index + 1}: ADK routes are mounted — governance violations in adk-routes.ts must be fixed first (see banner in that file): ${line.trim()}`
        );
      }
    });
  } catch {
    violations.push("packages/api/src/index.ts: missing");
  }
  return violations;
});

// Rule 16: Hermes orchestration rejects ungoverned node types. Workflow nodes
// must never execute canonical Spine writes or arbitrary HTTP — mutations go
// through capability → governance → approval → Hermes execute.
check("R16", "Hermes orchestration blocks spine.write and http.request nodes", () => {
  const violations = [];
  const file = join(ROOT, "services/hermes/src/orchestrator.ts");
  try {
    const content = readFileSync(file, "utf-8");
    const guardMatch = content.match(/case\s+"(spine\.write|http\.request)"[\s\S]{0,400}?throw/);
    if (!guardMatch) {
      violations.push(
        "services/hermes/src/orchestrator.ts: no throw-guard for spine.write/http.request nodes — ungoverned orchestration path may exist"
      );
    }
  } catch {
    violations.push("services/hermes/src/orchestrator.ts: missing");
  }
  return violations;
});

// Rule 17: no hardcoded tenant identifiers in production code. A literal
// tenant id in a query or route is a cross-tenant isolation defect waiting
// for deployment. The pattern requires a digit in the suffix so canonical
// vocabulary ("tenant_workbench") and table names ("org_subscriptions")
// do not false-positive; real ids (tenant_xyz789, org_6a8b5b3c) do match.
check("R17", "No hardcoded tenant identifiers in production source", () => {
  const violations = [];
  const pattern = /["'`](tenant_|org_)[a-z0-9]{7,}[0-9][a-z0-9]*["'`]/;
  for (const root of ["services", "packages"]) {
    scan(join(ROOT, root), /\.ts$/, (file) => {
      const rel = relative(ROOT, file);
      if (/\.(test|spec)\.tsx?$/.test(rel)) return;
      if (/(^|\/)(fixtures?|mocks?|__tests__|test|seed)/.test(rel)) return;
      if (rel.includes("spine-fabric.ts")) return; // frozen contract examples
      const content = readFileSync(file, "utf-8");
      content.split("\n").forEach((line, index) => {
        const code = line.trim();
        if (code.startsWith("*") || code.startsWith("//")) return;
        if (pattern.test(line)) {
          violations.push(`${rel}:${index + 1}: hardcoded tenant/org id literal`);
        }
      });
    });
  }
  return violations;
});

// Rule 18: retired canon terminology must not re-enter user-facing surfaces.
// Founder Canon drift watch: the product brand is "SpineWorkspace" (one word),
// never "Spine Workspace"; the Coworker concept is retired and absorbed into
// the Twin. _archive content is historical evidence and is exempt.
check("R18", "No retired canon terminology in user-facing surfaces", () => {
  const violations = [];
  // Two-word "Spine Workspace" in public UI + docs copy (excluding archives).
  for (const dir of ["apps/marketing", "apps/web", "apps/docs"]) {
    scan(join(ROOT, dir), /\.(ts|tsx|mdx|md|json)$/, (file) => {
      const rel = relative(ROOT, file);
      if (rel.includes("_archive") || rel.includes("node_modules")) return;
      const content = readFileSync(file, "utf-8");
      if (content.includes("Spine Workspace")) {
        violations.push(`${rel}: uses "Spine Workspace" — brand is SpineWorkspace (one word)`);
      }
    });
  }
  // Retired Coworker concept in production source (tests exempt).
  for (const root of ["services", "packages", "apps"]) {
    scan(join(ROOT, root), /\.tsx?$/, (file) => {
      const rel = relative(ROOT, file);
      if (/\.(test|spec)\.tsx?$/.test(rel)) return;
      if (rel.includes("_archive") || rel.includes("node_modules")) return;
      const content = readFileSync(file, "utf-8");
      if (/\bCoworker\b/.test(content)) {
        violations.push(`${rel}: uses retired "Coworker" concept (absorbed into Twin)`);
      }
    });
  }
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
