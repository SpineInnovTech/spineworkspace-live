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
 * 14. One Access is the only auth surface
 * 15. Provider OAuth initiation never lives in an app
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

// ─── Shared surfaces ────────────────────────────────────────────────────────
// Auth and the connector runtime are common to every app. `SHARED_HOSTS` in
// packages/workbench-config already declares this; R13 and R14 stop apps from
// quietly growing their own.
//
// Both lists are ratchets: entries record surfaces that predate the rule and
// may only be removed. Adding an entry re-opens the boundary and is a change
// that needs its own justification.

const KNOWN_AUTH_SURFACES = new Set([
  // apps/web carries two competing stacks — Clerk and Supabase.
  // apps/auth is the only app that may own one; every other entry here is debt.
  "apps/web/app/auth/login/page.tsx",
  "apps/web/app/auth/sign-up/page.tsx",
  "apps/web/app/auth/sign-up-success/page.tsx",
  "apps/web/app/sign-in/page.tsx",
  "apps/web/app/sign-in/[[...sign-in]]/page.tsx",
  "apps/web/app/sign-up/page.tsx",
  "apps/web/app/sign-up/[[...sign-up]]/page.tsx",
  // apps/web also hand-rolls a third and fourth: a credential form backed by
  // lib/auth-context, and a page that redirects to a hardcoded gateway host
  // and accepts a pasted API token.
  "apps/web/components/core/auth/login-page.tsx",
  "apps/web/app/login/page.tsx",
  // apps/one-access hand-rolls a fifth.
  "apps/one-access/src/app/sign-in/page.tsx",
  "apps/one-access/src/app/sign-up/page.tsx",
  "apps/one-access/src/app/api/v1/auth/route.ts",
  // apps/platform issues its own sessions.
  "apps/platform/app/api/v1/auth/session/route.ts",
]);

const KNOWN_APP_OAUTH_INITIATORS = new Set([
  "apps/web/app/api/connectors/[provider]/connect/route.ts",
  "apps/web/app/api/connectors/[provider]/callback/route.ts",
]);

// Rule 13: auth is a shared surface. apps/auth owns it; no other app may
// present a sign-in/sign-up screen or mint its own session.
check("R13", "One Access is the only auth surface", () => {
  const violations = [];
  const authPath =
    /(^|\/)(sign-in|sign-up|sign-up-success|login)(\/|$)|\/auth\/(login|sign-up)|\/api\/v[0-9]+\/auth(\/|$)/;
  // Importing an auth SDK is consuming the shared surface (ClerkProvider, auth()).
  // Only credential submission and rendered sign-in/sign-up surfaces implement one.
  const authImpl =
    /supabase\.auth\.signIn|supabase\.auth\.signUp|signInWithPassword|signUpWithPassword|<SignIn\b|<SignUp\b|ClerkSignIn/;
  scan(join(ROOT, "apps"), /\.(ts|tsx)$/, (file) => {
    const rel = relative(ROOT, file).split("\\").join("/");
    if (rel.startsWith("apps/auth/")) return;
    if (/\.(test|spec)\.tsx?$/.test(rel)) return;
    if (KNOWN_AUTH_SURFACES.has(rel)) return;
    const isSurface = authPath.test(rel) || authImpl.test(readFileSync(file, "utf-8"));
    if (isSurface) {
      violations.push(
        `${rel}: implements auth outside apps/auth — federate to auth.spineworkspace.com`
      );
    }
  });
  return violations;
});

// Rule 14: the connector runtime is a shared surface. Provider OAuth is
// initiated by services/connector so it stays permission-checked and auditable;
// an app that builds its own authorize URL bypasses that.
check("R14", "Provider OAuth initiation never lives in an app", () => {
  const violations = [];
  const authorize =
    /oauth2?\/authorize|accounts\.google\.com\/o\/oauth2|slack\.com\/oauth|api\.notion\.com\/v1\/oauth/;
  scan(join(ROOT, "apps"), /\.(ts|tsx)$/, (file) => {
    const rel = relative(ROOT, file).split("\\").join("/");
    if (/\.(test|spec)\.tsx?$/.test(rel)) return;
    if (KNOWN_APP_OAUTH_INITIATORS.has(rel)) return;
    if (authorize.test(readFileSync(file, "utf-8"))) {
      violations.push(
        `${rel}: initiates provider OAuth in an app — route it through services/connector`
      );
    }
  });
  return violations;
});

// Rule 15: a platform secret never falls back to a literal.
// A committed fallback is worse than a missing key: `SIGNATURE_KEY || "dev-secret"`
// signs governance decisions with a value anyone reading the repo can forge, and
// `SERVICE_SECRET || ""` sends a blank credential. Missing keys must fail closed;
// they are provisioned into Infisical by scripts/manage-secrets.ts and bound with
// `wrangler secret put`.
//
// Ratchet: these files predate the rule and may only be removed.
// NEXT_PUBLIC_* is excluded — those values are publishable by contract.
const KNOWN_SECRET_FALLBACKS = new Set([
  "services/intelligence/src/think/cognitive-brain.ts",
  "packages/webhooks/src/worker.ts",
  "packages/api/src/index.ts",
  "packages/api/src/adk-routes.ts",
  "packages/api/src/webhooks.ts",
  "packages/api/src/sync.ts",
  "packages/api/src/spend.ts",
  "packages/api/src/insights.ts",
  "packages/api/src/goals.ts",
  "packages/api/src/cs.ts",
  "packages/api/src/capability-routes.ts",
  "packages/api/src/billing.ts",
  "packages/coda-pack/sync-org-memory.ts",
  "packages/connectors/memory-repo/src/sync.ts",
  "apps/web/app/api/platform/[...path]/route.ts",
]);

check("R15", "Platform secrets never fall back to a literal", () => {
  const violations = [];
  const fallback = /\.[A-Z0-9_]*(SECRET|KEY|TOKEN|PASSWORD|CREDENTIAL)[A-Z0-9_]*\s*\|\|\s*"/;
  for (const root of ["services", "apps", "packages"]) {
    scan(join(ROOT, root), /\.(ts|tsx)$/, (file) => {
      const rel = relative(ROOT, file).split("\\").join("/");
      if (/\.(test|spec)\.tsx?$/.test(rel) || /(^|\/)test-/.test(rel)) return;
      if (KNOWN_SECRET_FALLBACKS.has(rel)) return;
      for (const line of readFileSync(file, "utf-8").split("\n")) {
        if (line.includes("NEXT_PUBLIC_")) continue;
        if (fallback.test(line)) {
          violations.push(`${rel}: secret falls back to a literal — fail closed instead`);
          return;
        }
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
