#!/usr/bin/env node
/**
 * Architecture Boundary Check — CI Gate
 *
 * Enforces architectural rules by scanning imports across packages.
 * Run: node scripts/validate/check-architecture-boundaries.mjs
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
 * 10. The public MCP surface is exactly the 29 semantic tools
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
 *     (SpineWorkspace-as-brand retired per ADR-2026-09-28-01 —
 *      canonical identity "SpineWorkspace"; "Spine Workspace" is informal
 *      prose only outside the founder-directed public marketing surface;
 *      Coworker absorbed into Twin)
 * 25. Product apps and the platform are coupled only as the boundary ledger
 *     records (ADR-2026-11-12-03; config/governance/repository-boundary.json)
 */

import { existsSync, readFileSync, readdirSync, statSync } from "fs";
import { join, relative } from "path";

import { collectR13ViolationsForFile } from "../lib/architecture-r13-scan.mjs";
import { collectSpacedBrandViolationsForFile } from "../lib/architecture-r18-brand.mjs";
import { boundaryViolations } from "../lib/repository-boundary.mjs";

const ROOT = join(import.meta.dirname, "..", "..");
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
  } catch {
    // Missing or unreadable paths contribute no files to this scan.
  }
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
        line.includes('from "@spineworkspace/connectors') &&
        !line.includes("/catalog") &&
        !line.includes("/registry") &&
        !line.includes("/catalog-types") &&
        !line.includes("/marketplace")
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
  for (const webDir of ["apps/web/app", "apps/web/components"].map((dir) => join(ROOT, dir))) {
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
  }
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
      content.includes('from "@spineworkspace/web"') ||
      content.includes('from "@spineworkspace/ui"') ||
      content.includes('from "@spineworkspace/design-system"') ||
      content.includes('from "@spineworkspace/core"')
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

const APP_DIRS = ["apps/web/app", "apps/web/components", "apps/platform"];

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
    { dir: "apps/web/app", label: "Workbench" },
    { dir: "apps/web/components", label: "Workbench" },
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

// Rule 9: the public MCP surface is exactly the 29 semantic tools.
check("R9", "Public MCP surface is exactly the 29 semantic tools", () => {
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
    // Ratified 2026-09-27 (ADR-2026-09-27-01): five public projection readers —
    // Work, Evidence, Goals, KPIs, Signals are canon-approved Spine reads.
    "get_goals",
    "get_kpis",
    "get_signals",
    "get_work",
    "get_evidence",
    // Ratified 2026-09-27 (ADR-2026-09-27-02): BC-depth + governed
    // change-analysis reads — bundle, continuity triad, entity detail,
    // change impact, impact summary.
    "get_business_context",
    "get_context_continuity",
    "get_entity_detail",
    "get_change_impact",
    "get_impact_summary",
  ];

  if (names.length !== 29) {
    violations.push(`public MCP tool count is ${names.length}, expected exactly 29`);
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
      // A module that begins with `import "server-only"` cannot be bundled for
      // the client: Next.js fails the build if a client component reaches it.
      if (/^\s*import\s+["']server-only["']\s*;?\s*$/m.test(content)) return;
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
// Rule 13: Canonical Spine SQL writes are confined to the Pipeline and Spine
// store. Every mutation form is caught — INSERT INTO, INSERT OR REPLACE INTO,
// REPLACE INTO, UPDATE, DELETE FROM, MERGE INTO, UPSERT — the earlier pattern
// silently missed `INSERT OR REPLACE` snapshot writes. A write outside the
// governed services may exist only as an explicitly declared edge-serving
// projection write (ADR-2026-09-15-01 §2: D1 carries serving copies, never
// canonical truth), marked `EDGE_PROJECTION_WRITE` within two lines of the
// statement so the declaration is mechanically auditable.
check("R13", "Canonical Spine SQL writes are confined to governed writers or declared edge projections", () => {
  const violations = [];
  for (const root of ["services", "packages", "apps"]) {
    scan(join(ROOT, root), /\.(ts|tsx)$/, (file) => {
      const rel = relative(ROOT, file);
      violations.push(...collectR13ViolationsForFile(rel, readFileSync(file, "utf-8")));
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

// ─────────────────────────────────────────────────────────────────────────────
// Founder-Canon contract invariants (ADR-2026-09-15-01)
// These enforce product semantics independent of physical storage placement.
// ─────────────────────────────────────────────────────────────────────────────

// Rule 19: memory-scope separation — organizational memory (org_memory) is the
// governed truth lane; nothing outside the Pipeline may write it directly.
// conversational_memory / agent_memory / personal_memory are the AI-Continuity
// and Personal-Contextual scopes — legitimately writable working stores; the
// boundary is crossed only when content is promoted into org_memory, which must
// go through the governed promotion path (Pipeline or a 'staging' proposal row).
check("R19", "Organizational memory writes are confined to governed promotion", () => {
  const violations = [];
  const pattern = /INSERT\s+INTO\s+org_memory/i;
  for (const root of ["services", "packages", "apps"]) {
    scan(join(ROOT, root), /\.(ts|tsx)$/, (file) => {
      const rel = relative(ROOT, file);
      if (/\.(test|spec)\.tsx?$/.test(rel)) return;
      // The Pipeline is the governed promotion writer and EdgeSync replicator.
      if (rel.startsWith("services/pipeline/")) return;
      const content = readFileSync(file, "utf-8");
      content.split("\n").forEach((line, index) => {
        if (pattern.test(line)) {
          // A direct insert is only legitimate if it lands in the staging lane
          // (a proposal pending governed review), not published truth.
          const stmtWindow = content.slice(
            content.split("\n").slice(0, index).join("\n").length,
            content.split("\n").slice(0, index).join("\n").length + 600
          );
          if (/governance_state['"`]?\s*[,=]?\s*['"`]?(staging|pending_review)['"`]?/i.test(stmtWindow) ||
              /['"`](staging|pending_review)['"`]/.test(stmtWindow)) {
            return; // staging lane — a proposal, not published truth
          }
          violations.push(
            `${rel}:${index + 1}: direct org_memory insert outside governed promotion: ${line.trim().slice(0, 90)}`
          );
        }
      });
    });
  }
  return violations;
});

// Rule 20: every Neon/Postgres operational query is tenant-scoped. A department
// or spine table read/write without a tenant predicate in the same statement is
// a cross-tenant leak waiting for a deployment. We scan files that open a
// neon() connection, strip comments, and require each `FROM <dept_schema>.` /
// UPDATE / INSERT statement to carry a tenant predicate (tenant_id, tenantId,
// or a parameterized tenant bind).
check("R20", "Neon operational queries are tenant-scoped", () => {
  const violations = [];
  const deptSchemas = "(spine|sales|cs|support|marketing|product|finance|legal|hr|revops|industry_\\w+)";
  const fromPattern = new RegExp(`(FROM|INTO|UPDATE|JOIN)\\s+${deptSchemas}\\.`, "i");
  const tenantPattern = /tenant_id|tenantId|tenant\b/i;
  for (const root of ["services", "packages"]) {
    scan(join(ROOT, root), /\.ts$/, (file) => {
      const rel = relative(ROOT, file);
      if (/\.(test|spec)\.tsx?$/.test(rel)) return;
      let content = readFileSync(file, "utf-8");
      // Only audit files that actually open a Neon/Postgres connection.
      if (!/neon\s*\(|DATABASE_URL|FORTRESS_DATABASE_URL/.test(content)) return;
      // Strip block and line comments so prose like "update Spine." can't match.
      content = content
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/[^\n]*/g, "");
      // Split into statement-ish blocks on sql` boundaries.
      const blocks = content.split(/sql`/);
      for (const block of blocks) {
        if (fromPattern.test(block)) {
          const stmt = block.slice(0, block.indexOf("`") === -1 ? 400 : block.indexOf("`"));
          if (!tenantPattern.test(stmt)) {
            const line = content.slice(0, content.indexOf(block)).split("\n").length;
            violations.push(`${rel}~line ${line}: dept-schema query lacks tenant predicate`);
          }
        }
      }
    });
  }
  return violations;
});

// Rule 21: the public MCP write surface delegates to Governance, never executes
// directly. prepare_action must call prepareGovernedAction, approve_action must
// call approveGovernedAction AND canApprove, store_in_spine must go through
// proposeMemory. Rewiring any of these to a direct write would break the
// governed-action contract (Canon §15, §26).
check("R21", "Public MCP write tools delegate to Governance", () => {
  const violations = [];
  const file = join(ROOT, "services/mcp-connector/src/continuity-bridge.ts");
  try {
    const content = readFileSync(file, "utf-8");
    const checks = [
      { tool: "prepare_action", need: ["prepareGovernedAction"], label: "prepares an immutable plan via Governance" },
      { tool: "approve_action", need: ["canApprove", "approval_pending_human_verification"], label: "requires authority check and human verification URL (FI-03 / INV-38-9)" },
      { tool: "store_in_spine", need: ["proposeMemory"], label: "routes to governed promotion, not a direct write" },
    ];
    for (const { tool, need, label } of checks) {
      const caseIdx = content.indexOf(`case "${tool}"`);
      if (caseIdx === -1) {
        violations.push(`continuity-bridge.ts: public tool "${tool}" has no dispatch case`);
        continue;
      }
      // Inspect the code for this case (up to the next case or a large window).
      const nextCaseIdx = content.indexOf("\n    case ", caseIdx + 1);
      const window = content.slice(caseIdx, nextCaseIdx !== -1 ? nextCaseIdx : caseIdx + 8000);
      for (const needle of need) {
        if (!window.includes(needle)) {
          violations.push(`continuity-bridge.ts: "${tool}" does not ${label} (missing ${needle})`);
        }
      }
    }
  } catch {
    violations.push("services/mcp-connector/src/continuity-bridge.ts: missing");
  }
  return violations;
});

// Rule 22: provider acknowledgement is not verified completion. The connector
// dispatch path must record provider acceptance as `acknowledged` (or an
// equivalent intermediate state), never `verified`/`completed` — verification
// requires re-ingestion and reconciliation (Canon §21). A dispatch result that
// stores a terminal success status fabricates closure.
check("R22", "Provider acknowledgement is not recorded as verified completion", () => {
  const violations = [];
  const files = [
    "services/connector/src/routes/capability.ts",
    "services/hermes/src/execution-engine.ts",
    "services/hermes/src/connector-adapter.ts",
  ];
  for (const f of files) {
    try {
      const content = readFileSync(join(ROOT, f), "utf-8");
      content.split("\n").forEach((line, index) => {
        const code = line.trim();
        if (code.startsWith("*") || code.startsWith("//")) return;
        // Flag a dispatch/result literal claiming verified or completed.
        if (/\b(status|state)\s*:\s*["'`](verified|completed)["'`]/.test(line)) {
          violations.push(`${f}:${index + 1}: records ${code.slice(0, 60)} as a terminal state — ack is not verified closure`);
        }
      });
    } catch {
      violations.push(`${f}: missing`);
    }
  }
  return violations;
});

// Rule 18: retired canon terminology must not re-enter user-facing surfaces.
// ADR-2026-09-28-01 + 2026-10-08: "IntegrateWise" as a product/platform brand
// is retired. Parent = Spine InnovLabs. Product = SpineWorkspace (compact).
// Leftover integratewise-* Cloudflare names are inventory IDs, not product DNS.
// The public marketing surface uses founder-directed "Spine Workspace" spelling
// (2026-10-18); other scanned surfaces retain the compact form.
// Archive/outbox/extracted content is historical evidence, exempt.
const INTEGRATEWISE_BRAND_PATTERNS = [
  /IntegrateWise (?:platform|product|AI|OS|workspace)/i,
  /IntegrateWise (?:powers|enables|provides|delivers)/i,
  /IntegrateWise is the (?:infrastructure |integration )?platform/i,
  /the IntegrateWise platform/i,
];
check("R18", "No retired canon terminology in user-facing surfaces", () => {
  const violations = [];
  // Baseline: files with pre-existing IntegrateWise-as-brand debt are
  // recorded so the rule gates NEW prose without requiring a flag-day
  // rewrite. Removing a file from the baseline means it was remediated.
  let baseline = new Set();
  try {
    baseline = new Set(
      readFileSync(join(ROOT, "scripts/canon-vocabulary-baseline.txt"), "utf-8")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
    );
  } catch {
    /* no baseline → everything is enforced */
  }
  for (const dir of ["apps/marketing", "apps/web", "apps/docs"]) {
    scan(join(ROOT, dir), /\.(ts|tsx|mdx|md|json)$/, (file) => {
      const rel = relative(ROOT, file);
      if (
        baseline.has(rel) ||
        rel.includes("_archive") ||
        rel.includes("node_modules") ||
        rel.includes("outbox") ||
        rel.includes("/archive/") ||
        rel.includes("extracted_imports")
      )
        return;
      const content = readFileSync(file, "utf-8");
      content.split("\n").forEach((line) => {
        for (const pattern of INTEGRATEWISE_BRAND_PATTERNS) {
          if (!pattern.test(line)) continue;
          // Legal/entity and meta-canon lines are legitimate.
          if (/LLP|legacy|legal|superseded|ADR-2026-09-28-01/i.test(line)) return;
          violations.push(
            `${rel}: IntegrateWise-as-brand phrasing — canonical identity is SpineWorkspace (ADR-2026-09-28-01)`
          );
          return;
        }
      });
    });
  }
  // Preserve compact spelling outside the explicitly authorized marketing scope.
  for (const dir of ["apps/marketing", "apps/web", "apps/docs"]) {
    scan(join(ROOT, dir), /\.(ts|tsx|mdx|md|json)$/, (file) => {
      const rel = relative(ROOT, file);
      if (rel.includes("_archive") || rel.includes("node_modules")) return;
      const content = readFileSync(file, "utf-8");
      violations.push(...collectSpacedBrandViolationsForFile(rel, content));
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

// Rule 20: P0.5 authority convergence — no enabled AI bypass paths
check("R20", "P0.5: mounted AI routes must not bypass authority chain", () => {
  const violations = [];
  const aiChat = readFileSync(join(ROOT, "apps/web/app/api/ai/chat/route.ts"), "utf-8");
  if (!/fetchAiBoundedContext/.test(aiChat) || /createClient|from "@\/lib\/supabase/.test(aiChat)) {
    violations.push(
      "apps/web/app/api/ai/chat/route.ts: must use fetchAiBoundedContext (no direct Supabase reads)"
    );
  }
  const brainstormExecute = readFileSync(
    join(ROOT, "apps/web/app/api/brainstorm/execute/route.ts"),
    "utf-8"
  );
  if (!/BRAINSTORM_EXECUTE_QUARANTINED/.test(brainstormExecute)) {
    violations.push(
      "apps/web/app/api/brainstorm/execute/route.ts: must remain quarantined (G19)"
    );
  }
  const twinOrch = readFileSync(
    join(ROOT, "services/intelligence/src/agents/specialized/twin-orchestrator.ts"),
    "utf-8"
  );
  if (/mcp\.spineworkspace\.com\/invoke/.test(twinOrch)) {
    violations.push(
      "services/intelligence/src/agents/specialized/twin-orchestrator.ts: raw MCP invoke forbidden (G33)"
    );
  }
  const proposalSrc = readFileSync(
    join(ROOT, "services/intelligence/src/govern/proposal.ts"),
    "utf-8"
  );
  if (
    !/requireExecutionApprovalLineage/.test(proposalSrc) ||
    /approval same as proposal for now/.test(proposalSrc)
  ) {
    violations.push(
      "services/intelligence/src/govern/proposal.ts: execution must require distinct approval lineage (G29)"
    );
  }
  return violations;
});

// Rule 24 (G-24): Plane-3 canonical packages and migrated spine workbench surface must not
// import vendor DB SDKs or Neon-specific adapter entry points — use store contracts only.
check(
  "R24",
  "Plane 3 / spine workbench must not import vendor relational DB SDKs (G-24)",
  () => {
    const violations = [];
    const forbiddenImport =
      /from\s+["'](@neondatabase\/serverless|@spineworkspace\/adapters\/neon(?:-relational-store)?)["']/;

    const allowedVendorBindingFiles = new Set([
      "services/spine/src/relational-store-binding.ts",
    ]);

    const scanRoots = [
      join(ROOT, "packages/spine-schema/src"),
      join(ROOT, "packages/spine-entities/src"),
      join(ROOT, "packages/context-contracts/src"),
      join(ROOT, "packages/capability/src"),
      join(ROOT, "services/spine/src/neon-workbench.ts"),
    ];

    for (const root of scanRoots) {
      scan(root, /\.ts$/, (file) => {
        const rel = relative(ROOT, file);
        if (allowedVendorBindingFiles.has(rel)) return;
        const content = readFileSync(file, "utf-8");
        const lines = content.split("\n");
        for (const line of lines) {
          if (forbiddenImport.test(line)) {
            violations.push(`${rel}: forbidden vendor relational import: ${line.trim()}`);
          }
        }
      });
    }
    return violations;
  }
);

// Rule 23: Cloudflare substrate imports confined to adapters and workflow entrypoints (expand scan roots over time)
check("R23", "Spine domain layers must not import Cloudflare worker bindings directly", () => {
  const violations = [];
  const forbidden = [
    /from\s+["']cloudflare:workers["']/,
    /from\s+["']@cloudflare\/workers-types["']/,
    /import\s+type\s+\{[^}]*\bD1Database\b/,
    /import\s+type\s+\{[^}]*\bR2Bucket\b/,
    /import\s+type\s+\{[^}]*\bKVNamespace\b/,
    /import\s+type\s+\{[^}]*\bDurableObjectNamespace\b/,
    /import\s+type\s+\{[^}]*\bWorkflowStep\b/,
  ];

  function allowedSubstratePath(rel) {
    if (rel.startsWith("packages/cloudflare-adapters/")) return true;
    if (rel.includes("/adapters/cloudflare/")) return true;
    if (rel.includes("/runtime/cloudflare/")) return true;
    if (/\/workflows\/[^/]+\.ts$/.test(rel)) return true;
    if (rel.endsWith("/agents/bulk-swarm.ts")) return true;
    if (rel.includes("/wrangler.toml")) return true;
    return false;
  }

  const scanRoots = [
    join(ROOT, "packages/contracts/src"),
    join(ROOT, "apps/web/lib"),
    join(ROOT, "apps/web/app/api"),
    join(ROOT, "services/intelligence/src/agents"),
    join(ROOT, "services/intelligence/src/lib"),
    join(ROOT, "services/gateway/src/internal"),
    join(ROOT, "services/session-logs/src/ingest"),
  ];

  for (const root of scanRoots) {
    scan(root, /\.(ts|tsx|mts)$/, (file) => {
      const rel = relative(ROOT, file);
      if (allowedSubstratePath(rel)) return;
      if (rel.includes("/node_modules/")) return;
      const content = readFileSync(file, "utf-8");
      for (const pattern of forbidden) {
        if (pattern.test(content)) {
          violations.push(`${rel}: forbidden Cloudflare substrate import (${pattern})`);
          break;
        }
      }
    });
  }
  return violations;
});

// Rule 24: orchestration must not call provider-specific secret/identity getters (adapter layer only)
check("R24", "Orchestration avoids provider-named identity/secret resolvers", () => {
  const violations = [];
  const forbidden = [
    /\bresolveDescopeProjectId\b/,
    /\bresolveDescopeManagementKey\b/,
    /\bgetInfisicalSecret\b/,
    /\bopenNeon\s*\(/,
    /\bcreateSalesforceClient\b/,
  ];
  const allowPath = (rel) =>
    rel.includes("/adapters/") ||
    rel.includes("descope-auth.ts") ||
    rel.includes("descope-callback.ts") ||
    rel.includes("identity-principal.ts") ||
    rel.includes("resolve-descope-vault-secrets.ts") ||
    rel.includes("resolve-identity-secrets.ts") ||
    rel.includes("scripts/uat/") ||
    rel.includes("scripts/manage-secrets.ts") ||
    rel.includes("scripts/vault-get") ||
    rel.includes("packages/descope-mcp/") ||
    rel.includes("packages/omni-router/src/connector-registrations.ts") ||
    rel.endsWith(".test.ts") ||
    rel.endsWith(".test.tsx");

  const scanRoots = [
    join(ROOT, "services/gateway/src"),
    join(ROOT, "apps/web"),
    join(ROOT, "services/workbench/src"),
    join(ROOT, "packages/config/src"),
  ];

  for (const root of scanRoots) {
    scan(root, /\.(ts|tsx)$/, (file) => {
      const rel = relative(ROOT, file);
      if (allowPath(rel)) return;
      const content = readFileSync(file, "utf-8");
      for (const pattern of forbidden) {
        if (pattern.test(content)) {
          violations.push(`${rel}: provider-specific orchestration (${pattern})`);
          break;
        }
      }
    });
  }
  return violations;
});

// Rule 27: Parameterized spinenetworkMCP contract — never expose bare mcp-gateway.spineworkspace.com
check(
  "R27",
  "spinenetworkMCP parameterized contract & zero bare mcp-gateway.spineworkspace.com runner",
  () => {
    const violations = [];
    const scanTargets = [
      "scripts/spineworkspace-mcp-bridge.mjs",
      "apps/web/app/api/mcp",
      "apps/web/components/platform",
      "apps/web/components/onboarding",
      "services/mcp-gateway/src",
      "services/mcp-connector/src",
      "services/gateway/src/workbench-mcp-pool.ts",
    ];

    for (const target of scanTargets) {
      const fullPath = join(ROOT, target);
      if (!existsSync(fullPath)) continue;
      const stat = statSync(fullPath);
      if (stat.isFile()) {
        const content = readFileSync(fullPath, "utf-8");
        if (/mcp-gateway\.spineworkspace\.com/.test(content)) {
          violations.push(
            `${target}: exposes legacy bare runner host mcp-gateway.spineworkspace.com (must use https://mcp.spineworkspace.com with spinenetworkMCP parameters)`
          );
        }
      } else {
        scan(fullPath, /\.(ts|tsx|mjs|js)$/, (file) => {
          const rel = relative(ROOT, file);
          if (/\.(test|spec|challenge|adversarial)\.(ts|tsx|mjs|js)$/.test(rel)) return;
          const content = readFileSync(file, "utf-8");
          if (/mcp-gateway\.spineworkspace\.com/.test(content)) {
            violations.push(
              `${rel}: exposes legacy bare runner host mcp-gateway.spineworkspace.com (must use https://mcp.spineworkspace.com with spinenetworkMCP parameters)`
            );
          }
        });
      }
    }

    const bridgePath = join(ROOT, "scripts/spineworkspace-mcp-bridge.mjs");
    if (existsSync(bridgePath)) {
      const bridgeSrc = readFileSync(bridgePath, "utf-8");
      for (const requiredEnv of [
        "SPINEWORKSPACE_MCP_URL",
        "SPINEWORKSPACE_TENANT_ID",
        "SPINEWORKSPACE_ORGANIZATION_ID",
        "SPINEWORKSPACE_CLIENT_ID",
        "SPINEWORKSPACE_ACCOUNT_ID",
      ]) {
        if (!bridgeSrc.includes(requiredEnv)) {
          violations.push(
            `scripts/spineworkspace-mcp-bridge.mjs: missing required spinenetworkMCP parameter ${requiredEnv}`
          );
        }
      }
    }
    return violations;
  }
);

// Rule 28: MCP Pool convergence (29 ratified tools + discovered environments) & dynamic tenant binding
check(
  "R28",
  "MCP Pool convergence (29 ratified semantic tools) & dynamic tenant binding (ADR-2026-10-08-02)",
  () => {
    const violations = [];
    const contractPath = join(
      ROOT,
      "packages/contracts/src/platform/workbench-mcp-pool-evidence.ts"
    );
    if (existsSync(contractPath)) {
      const contractSrc = readFileSync(contractPath, "utf-8");
      if (!contractSrc.includes("SPINE_NETWORK_RATIFIED_TOOLS")) {
        violations.push(
          "packages/contracts/src/platform/workbench-mcp-pool-evidence.ts: must export SPINE_NETWORK_RATIFIED_TOOLS"
        );
      }
      for (const plane of [
        "Continuity & Context",
        "Business Context & KPIs/Signals/Work",
        "Twin & Governed Actions",
      ]) {
        if (!contractSrc.includes(plane)) {
          violations.push(
            `packages/contracts/src/platform/workbench-mcp-pool-evidence.ts: missing capability plane ${plane}`
          );
        }
      }
    }

    const regPath = join(ROOT, "services/mcp-pool/src/registrations.ts");
    if (existsSync(regPath)) {
      const regSrc = readFileSync(regPath, "utf-8");
      if (/allowedTenants:\s*\[\s*["']iw-customer-zero["']\s*\]/.test(regSrc)) {
        violations.push(
          'services/mcp-pool/src/registrations.ts: Spine MCP must not hardcode allowedTenants: ["iw-customer-zero"] (use allowedTenants: [] per ADR-2026-10-08-02)'
        );
      }
    }

    const zeroFallbackTargets = [
      "apps/web/app/api/connections/provider-connect/route.ts",
      "apps/web/lib/ai-model-discovery.ts",
      "apps/web/lib/capability/authority-store.ts",
    ];
    for (const relTarget of zeroFallbackTargets) {
      const fullTarget = join(ROOT, relTarget);
      if (existsSync(fullTarget)) {
        const src = readFileSync(fullTarget, "utf-8");
        if (
          /["']tenant-customer-zero["']|\|\|\s*["']customer-zero["']|=\s*["']iw-customer-zero["']/.test(
            src
          )
        ) {
          violations.push(
            `${relTarget}: contains hardcoded customer-zero tenant fallback in production code`
          );
        }
      }
    }
    return violations;
  }
);

// Rule 29: 13-Domain Product Site Doors, Domain-Contextual Pricing & Zero Role-Picker Onboarding
check(
  "R29",
  "13-Domain Product Site nav, domain-contextual pricing & domain-driven onboarding (zero role-picker)",
  () => {
    const violations = [];
    const pricingPath = join(
      ROOT,
      "packages/workbench-config/src/domain-pricing-contract.ts"
    );
    if (!existsSync(pricingPath)) {
      violations.push(
        "packages/workbench-config/src/domain-pricing-contract.ts: missing canonical 13-domain pricing contract"
      );
    } else {
      const pricingSrc = readFileSync(pricingPath, "utf-8");
      if (!pricingSrc.includes("ANNUAL_DISCOUNT_PERCENT: 20")) {
        violations.push(
          "packages/workbench-config/src/domain-pricing-contract.ts: must preserve 20% annual discount constant"
        );
      }
    }

    const onboardingPath = join(
      ROOT,
      "apps/web/components/onboarding/discover-onboarding.tsx"
    );
    if (existsSync(onboardingPath)) {
      const onboardingSrc = readFileSync(onboardingPath, "utf-8");
      if (/name=["']work-role["']/.test(onboardingSrc)) {
        violations.push(
          'apps/web/components/onboarding/discover-onboarding.tsx: must not render manual role-picker radio grid (name="work-role")'
        );
      }
      if (!onboardingSrc.includes('"solution"')) {
        violations.push(
          "apps/web/components/onboarding/discover-onboarding.tsx: must support ?solution=<slug> query handoff"
        );
      }
    }

    const marketingEntryPath = join(ROOT, "apps/web/lib/auth/marketing-entry.ts");
    if (existsSync(marketingEntryPath)) {
      const entrySrc = readFileSync(marketingEntryPath, "utf-8");
      if (!entrySrc.includes('"solution"')) {
        violations.push(
          "apps/web/lib/auth/marketing-entry.ts: resolveMarketingAuthEntry must support ?solution=<slug> handoff"
        );
      }
    }
    return violations;
  }
);

// Rule 30: 13-Domain Workbench Single App Shell & Native Domain Views (Zero Stubs)
check(
  "R30",
  "13-Domain Workbench single ia-app-shell & native domain view bindings",
  () => {
    const violations = [];
    const resolverPath = join(
      ROOT,
      "apps/web/components/l1/domain-view-runtime-registry.tsx"
    );
    if (!existsSync(resolverPath)) violations.push("Missing native domain view registry");
    if (existsSync(resolverPath)) {
      const resolverSrc = readFileSync(resolverPath, "utf-8");
      for (const requiredExport of [
        "CSAtRiskView",
        "ProductEngineeringDeploymentsView",
        "ProductEngineeringCodeReviewsView",
        "ProductEngineeringIncidentQueueView",
      ]) {
        if (!resolverSrc.includes(requiredExport)) {
          violations.push(
            `apps/web/components/l1/domain-view-runtime-registry.tsx: missing native view binding ${requiredExport}`
          );
        }
      }
    }

    const shellPath = join(ROOT, "apps/web/components/shell/ia-app-shell.tsx");
    if (!existsSync(shellPath)) violations.push("Missing canonical application shell");
    if (existsSync(shellPath)) {
      const shellSrc = readFileSync(shellPath, "utf-8");
      if (!shellSrc.includes('data-testid="ia-app-shell"')) {
        violations.push(
          'apps/web/components/shell/ia-app-shell.tsx: must preserve data-testid="ia-app-shell"'
        );
      }
    }
    return violations;
  }
);

// Rule 31: Cross-Host Development Agent Continuity Plane & First-Class Host Adapters
check(
  "R31",
  "Cross-Host Development Agent Continuity Plane & first-class host adapter registrations",
  () => {
    const violations = [];
    for (const requiredFile of [
      "docs/canon/DEVELOPMENT-AGENT-CONTINUITY.md",
      "scripts/agent-continuity.mjs",
      "docs/continuity/LATEST-HANDOFF.md",
      "config/fabric/discovery/host-manifests/cursor.host-manifest.yaml",
      "config/fabric/discovery/host-manifests/antigravity.host-manifest.yaml",
      "config/fabric/discovery/host-manifests/kiro.host-manifest.yaml",
    ]) {
      if (!existsSync(join(ROOT, requiredFile))) {
        violations.push(`${requiredFile}: missing required Development Agent Continuity artifact`);
      }
    }

    const handoffPath = join(ROOT, "docs/continuity/LATEST-HANDOFF.md");
    if (existsSync(handoffPath)) {
      const handoffSrc = readFileSync(handoffPath, "utf-8");
      if (/(?:\/Users\/[A-Za-z0-9._-]+|\/home\/[A-Za-z0-9._-]+)\//.test(handoffSrc)) {
        violations.push(
          "docs/continuity/LATEST-HANDOFF.md: contains unredacted machine home directory path"
        );
      }
    }

    const adaptersPath = join(ROOT, "config/hosts/host-adapters.json");
    if (existsSync(adaptersPath)) {
      const parsed = JSON.parse(readFileSync(adaptersPath, "utf-8"));
      const registeredIds = new Set((parsed.adapters || []).map((a) => a.id));
      for (const requiredHost of [
        "antigravity",
        "kiro",
        "cursor",
        "claude-code",
        "codex",
        "devin",
        "opencode",
        "windsurf",
      ]) {
        if (!registeredIds.has(requiredHost)) {
          violations.push(
            `config/hosts/host-adapters.json: missing first-class host adapter registration for "${requiredHost}"`
          );
        }
      }
    }
    return violations;
  }
);

// Rule 25: platform/product repository boundary (ADR-2026-11-12-03).
// This repository is the Spine Intelligence Platform. Product apps reach it
// only through the published package surface, and platform-side code never
// imports a product app. Remaining exceptions are listed one per line in the
// boundary ledger; the scan must match the ledger exactly, so coupling cannot
// grow unnoticed and a removed coupling must be struck from the ledger.
check("R25", "Product apps and the platform are coupled only as the boundary ledger records", () =>
  boundaryViolations(ROOT)
);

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
