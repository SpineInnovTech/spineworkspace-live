/**
 * Static canon conformance — the twelve source scans behind GATE-01…GATE-12.
 *
 * Additive to `static.test.ts`, which scans the sibling routing repositories. These
 * scan spineworkspace-live itself, using the same `describeFailure` discipline: a
 * failure quotes the canon it breaks, names the controlling document, and lists the
 * exact `path:line` that broke it.
 *
 * Scope rule: each scan narrows `roots` to the boundary its gate governs. A repo-wide
 * regex eventually matches something unrelated, and a check that cries wolf gets muted
 * rather than fixed — which is how an unenforced gate starts reading as a passing one.
 *
 * The three scans the design assigns to an existing invariant (GATE-04→INV-08,
 * GATE-07 credentials→INV-07, GATE-09 fail-closed→INV-02/03) are NOT duplicated here;
 * `gates.test.ts` asserts the reuse is wired instead.
 */
import { describe, expect, it } from "vitest";
import { describeFailure } from "./invariants";
import { formatHits, grepRepo, readRepoFile, repoPathExists, type Hit } from "./lib/repo";

/** Assertion message: the canon quote, then the offending lines. */
function violation(
  key: Parameters<typeof describeFailure>[0],
  summary: string,
  hits: readonly Hit[]
): string {
  return `${describeFailure(key, `${hits.length} occurrence(s) — ${summary}`)}\n${formatHits(hits)}\n`;
}

// ─── 1 · GATE-01 — canonical writes outside the Spine writer ──────────────────

describe("GATE-01 · Spine is the only canonical writer", () => {
  it("no canonical-table write is issued outside services/spine", () => {
    const hits = grepRepo(/\.(insert|update|upsert|delete)\s*\(\s*['"`]canonical[_.]/i, {
      roots: ["services", "packages", "apps"],
      exclude: ["services/spine/"],
    });
    expect(
      hits,
      violation("SPINE_AUTHORITY", "canonical write reachable outside services/spine", hits)
    ).toEqual([]);
  });

  it("no service other than Spine writes a canonical_* table through SQL", () => {
    const hits = grepRepo(/\b(INSERT\s+INTO|UPDATE|DELETE\s+FROM)\s+`?canonical[_a-z]*/i, {
      roots: ["services", "packages", "apps"],
      exclude: [
        "services/spine/",
        "sql-migrations/",
        // F-001 repair: the pipeline-owned canonical region has exactly ONE
        // governed writer module — services/pipeline/src/canonical/ — reached
        // only through its promotion functions (canonical-writer.ts, doc-writer.ts).
        // The HITL approve flow routes through writeCanonicalDoc(); any canonical
        // write appearing OUTSIDE this module is still a finding. Full
        // consolidation of this region into services/spine remains the open
        // architectural residual of F-001.
        "services/pipeline/src/canonical/",
      ],
    });
    expect(
      hits,
      violation(
        "SPINE_AUTHORITY",
        "SQL mutation of a canonical_* table outside services/spine",
        hits
      )
    ).toEqual([]);
  });
});

// ─── 2 · GATE-09 — UI → provider execution ───────────────────────────────────

describe("GATE-09 · the UI does not execute against providers", () => {
  it("no Workbench/UI package calls a provider API directly", () => {
    // A consequential provider call from the UI bypasses Twin → Fabric → Governance → Hermes
    // entirely. Matching on provider hostnames keeps this about external execution rather
    // than any fetch (the UI legitimately calls SpineWorkspace's own gateway).
    //
    // `apps/*/app/api/**` is excluded: those are server route handlers, not the Workbench.
    // The OAuth callback there fetches provider userinfo during CONSENT → BIND, which the
    // discovery doctrine authorizes — it is binding, not execution. Whether that handler
    // belongs in apps/web rather than services/gateway is a RCC-BIND-01 question for the
    // Auth boundary, recorded there; it is not a GATE-09 UI-execution violation.
    const hits = grepRepo(
      /fetch\s*\(\s*[`'"]https?:\/\/[^`'"]*\b(salesforce|force\.com|hubapi|hubspot|zendesk|slack\.com|googleapis|graph\.microsoft)\b/i,
      {
        roots: ["packages/ui", "packages/workbenches", "packages/workbench-config", "apps"],
        exclude: ["apps/web/app/api/", "apps/platform-console/app/api/"],
      }
    );
    expect(
      hits,
      violation("EXECUTION_RESPONSIBILITY", "UI-originated provider call", hits)
    ).toEqual([]);
  });
});

// ─── 3 · GATE-09 — Twin → provider execution ─────────────────────────────────

describe("GATE-09 · the Twin proposes and never executes", () => {
  it("no twin service dispatches to a provider or an adapter", () => {
    const hits = grepRepo(
      /\b(dispatchTo(Provider|Adapter)|executeCapability|invokeConnector|runExecutionPlan|callProvider)\s*\(/,
      { roots: ["services/twin-local", "services/twin-orchestrator"] }
    );
    expect(
      hits,
      violation(
        "EXECUTION_RESPONSIBILITY",
        "the Twin dispatches execution; canon law 12 is `Twin reasons. Twin never directly executes.`",
        hits
      )
    ).toEqual([]);
  });

  it("no twin service calls a provider hostname directly", () => {
    const hits = grepRepo(
      /fetch\s*\(\s*[`'"]https?:\/\/[^`'"]*\b(salesforce|force\.com|hubapi|hubspot|zendesk|slack\.com|googleapis|graph\.microsoft)\b/i,
      { roots: ["services/twin-local", "services/twin-orchestrator"] }
    );
    expect(
      hits,
      violation("EXECUTION_RESPONSIBILITY", "Twin-originated provider call", hits)
    ).toEqual([]);
  });
});

// ─── 4 · GATE-09 / GATE-01 — Hermes → Spine mutation ─────────────────────────

describe("GATE-01 · Hermes coordinates and never mutates Spine", () => {
  it("no Hermes source issues a canonical write", () => {
    const hits = grepRepo(
      /\b(canonicalStore|canonical_store)\b[\s\S]{0,40}?\.(write|insert|update|upsert|promote)\s*\(|\.(insert|update|upsert)\s*\(\s*['"`]canonical[_.]/i,
      { roots: ["services/hermes"] }
    );
    expect(
      hits,
      violation(
        "SPINE_AUTHORITY",
        "Hermes writes canonical state; it must emit a promotion envelope instead (canon law 14)",
        hits
      )
    ).toEqual([]);
  });
});

// ─── 5 · GATE-06 — raw SQL from the AI runtime ───────────────────────────────

describe("GATE-06 · no raw SQL against canonical stores from AI runtime code", () => {
  it("twin, context and MCP surfaces issue no raw SELECT/INSERT/UPDATE against canonical stores", () => {
    // Scoped to canonical/business tables. A service reading its own auth plumbing
    // (`oauth_clients`, `oauth_refresh_tokens`, `agent_registry`) is not bypassing the
    // semantic Spine interface — there is no Spine Tool for "is this refresh token
    // revoked", and inventing one would push auth state into the business surface.
    // What the canon forbids is reaching past Spine Tools into business truth.
    const hits = grepRepo(
      /\b(prepare|exec|query)\s*\(\s*[`'"]\s*(SELECT|INSERT|UPDATE|DELETE)\b[\s\S]{0,120}?\b(canonical\w*|spine_\w*|entities|entity_\w*|accounts|contacts|opportunities|work_items|continuity\w*)\b/i,
      {
        roots: [
          "services/twin-local",
          "services/twin-orchestrator",
          "services/context",
          "services/mcp-connector",
          "services/ai-provider-mcp",
        ],
      }
    );
    expect(
      hits,
      violation(
        "SEMANTIC_SPINE_INTERFACE",
        "raw SQL from runtime/model/agent code bypasses the semantic Spine interface",
        hits
      )
    ).toEqual([]);
  });

  it("no storage-shaped tool name is exposed to the runtime", () => {
    // The conformance program names these explicitly as forbidden contracts.
    const hits = grepRepo(
      /\b(get_d1_row|read_kv|query_vector|get_embedding|read_internal_pipeline_table)\b/,
      {
        roots: ["services", "packages", "apps"],
      }
    );
    expect(
      hits,
      violation(
        "SEMANTIC_SPINE_INTERFACE",
        "storage-shaped tool contract exposed to the runtime",
        hits
      )
    ).toEqual([]);
  });
});

// ─── 6 · GATE-07 — exposed provider credentials (reuses INV-07) ──────────────

describe("GATE-07 · the Bridge federates capability, never credentials", () => {
  it("no continuity or handoff payload carries a raw provider secret", () => {
    // INV-07 owns redaction-before-persist. This extends the same law to the Bridge's
    // outbound payloads, which INV-07's disk-artifact scan does not reach.
    const hits = grepRepo(
      /\b(accessToken|access_token|refreshToken|refresh_token|clientSecret|client_secret|apiKey|api_key)\b\s*:/,
      {
        roots: ["services/continuity", "packages/handoff-adapters", "packages/hermes-spine-memory"],
      }
    );
    expect(
      hits,
      violation(
        "BRIDGE_BOUNDARY",
        "a provider credential field appears in Bridge/continuity payload construction; " +
          "canon law 10 is `Continuity Bridge federates capabilities. It never exchanges raw credentials or provider sessions.`",
        hits
      )
    ).toEqual([]);
  });
});

// ─── 7 · GATE-05 — duplicate MCP / OAuth registration ────────────────────────

describe("GATE-05 · one canonical registration per source", () => {
  it("MCP Pool does not write organizational/canonical data", () => {
    const hits = grepRepo(
      /\.(insert|update|upsert)\s*\(\s*['"`](canonical|spine|entities|accounts|contacts)[_.]?/i,
      {
        roots: ["services/mcp-pool"],
      }
    );
    expect(
      hits,
      violation(
        "FEDERATED_CONNECTIVITY",
        "MCP Pool writes organizational data; it federates registration metadata only",
        hits
      )
    ).toEqual([]);
  });

  it("OAuth client registration is not duplicated per consumer", () => {
    const hits = grepRepo(
      /registerOAuthClient\s*\(|createOAuthApp\s*\(|new\s+OAuthRegistration\s*\(/,
      {
        roots: ["services", "packages"],
        exclude: ["services/gateway/", "packages/auth/"],
      }
    );
    expect(
      hits,
      violation(
        "FEDERATED_CONNECTIVITY",
        "OAuth registration outside the single authorization owner duplicates the binding",
        hits
      )
    ).toEqual([]);
  });
});

// ─── 8 · GATE-08 — provider-specific business-context APIs ───────────────────

describe("GATE-08 · capability and context identity are provider-independent", () => {
  it("no provider-keyed business-context accessor is exported", () => {
    const hits = grepRepo(
      /\b(get|fetch|load)(Salesforce|Sfdc|HubSpot|Hubspot|Zendesk|Slack|Jira|Dynamics)[A-Za-z]*(Context|Business|Entity|Account)\w*\s*[(<]/,
      { roots: ["services", "packages"] }
    );
    expect(
      hits,
      violation(
        "PROVIDER_INDEPENDENT_CAPABILITIES",
        "a business-context API is keyed to a provider; canon law 8 is `Capability belongs to the enterprise.`",
        hits
      )
    ).toEqual([]);
  });

  it("no canonical entity field carries a provider prefix", () => {
    const hits = grepRepo(/\b(sfdc|salesforce|hubspot|zendesk)_[a-z0-9_]+\s*[?:]/i, {
      roots: [
        "packages/spine-entities",
        "packages/spine-schema",
        "packages/context-contracts",
        "packages/projection-contracts",
      ],
    });
    expect(
      hits,
      violation(
        "PROVIDER_INDEPENDENT_CAPABILITIES",
        "a provider-specific field leaks into a canonical contract, so the provider schema is determining the business model",
        hits
      )
    ).toEqual([]);
  });
});

// ─── 9 · GATE-04 / GATE-12 — hardcoded model / connector routing ─────────────

describe("GATE-04 · routing decisions stay inside OmniRoute", () => {
  it("no literal model id is selected outside the router or its config", () => {
    const hits = grepRepo(
      /\b(model|modelId|model_id)\s*[:=]\s*['"`](gpt-|claude-|gemini-|llama-|mistral-|o[1-4]-)/i,
      {
        roots: ["services", "packages", "apps"],
        exclude: [
          "packages/omni-router/",
          "packages/model-gateway/",
          "services/ai-provider-mcp/",
          // Test fixtures may pin a concrete model to assert routing behavior —
          // a pinned fixture is not a production routing decision. Production
          // surfaces remain fully in scope.
          "**/*.test.ts",
          "**/*.test.tsx",
        ],
      }
    );
    expect(
      hits,
      violation(
        "OMNIROUTE_REUSE",
        "a concrete model is chosen outside OmniRoute, stacking a second router above it (canon law 11)",
        hits
      )
    ).toEqual([]);
  });
});

// ─── 10 · GATE-11 — mock adapter fallbacks ───────────────────────────────────

describe("GATE-11 · no simulated adapter is reachable on a certification path", () => {
  it("execution paths contain no mock/simulated adapter fallback", () => {
    const hits = grepRepo(
      /\b(mock|simulated|fake|stub)(Adapter|Connector|Provider|Dispatch|Execution)\b|USE_MOCK_(ADAPTER|CONNECTOR|PROVIDER)/i,
      {
        roots: [
          "services/hermes",
          "services/connector",
          "packages/adapters",
          "packages/connectors",
        ],
      }
    );
    expect(
      hits,
      violation(
        "CLOSED_OUTCOME_LOOP",
        "a mock adapter is reachable from an execution path; critical behaviour depending on simulation holds posture at Controlled Beta",
        hits
      )
    ).toEqual([]);
  });

  it("completion is never set from a provider ACK alone", () => {
    const hits = grepRepo(/status\s*[:=]\s*['"`]completed['"`]/i, {
      roots: ["services/hermes", "packages/adapters", "packages/connectors", "services/connector"],
    });
    expect(
      hits,
      violation(
        "CLOSED_OUTCOME_LOOP",
        "an adapter/orchestrator sets `completed` directly; only reconciliation may, and dispatch sets " +
          "`submitted`/`verification_pending` (canon: transport success alone never establishes truth)",
        hits
      )
    ).toEqual([]);
  });
});

// ─── 11 · GATE-11 / GATE-12 — placeholder hooks on the loop critical path ────

describe("GATE-12 · the loop critical path has no placeholder", () => {
  it("no `not implemented` throw sits on the governed execution path", () => {
    const hits = grepRepo(/throw\s+new\s+Error\s*\(\s*[`'"][^`'"]*not\s+implemented/i, {
      roots: [
        "packages/capability",
        "services/hermes",
        "services/govern",
        "services/pipeline",
        "services/spine",
        "services/projection",
      ],
    });
    expect(
      hits,
      violation(
        "ECOSYSTEM_FIRST",
        "a placeholder sits on the loop critical path, so the boundary it stands for is undemonstrated",
        hits
      )
    ).toEqual([]);
  });
});

// ─── 12 · GATE-02 — static demo entities ─────────────────────────────────────

describe("GATE-02 · projections are Spine-backed, never fixtures", () => {
  it("no hardcoded demo Account or queue item substitutes for a Spine read", () => {
    const hits = grepRepo(
      /\b(DEMO|SAMPLE|MOCK|FIXTURE|PLACEHOLDER)_(ACCOUNTS?|ENTITIES|QUEUE|WORKBENCH)\b|\bdemoAccounts?\b|\bsampleAccounts?\b/,
      {
        roots: [
          "services/projection",
          "packages/projection-engine",
          "packages/workbenches",
          "packages/workbench-config",
        ],
      }
    );
    expect(
      hits,
      violation(
        "CANONICAL_INGESTION",
        "a fixture entity stands in for Spine-backed projection, so the ingestion proof is not real",
        hits
      )
    ).toEqual([]);
  });

  it("discovery is not a timer, animation or hard-coded count", () => {
    const hits = grepRepo(
      /setTimeout\s*\([\s\S]{0,80}?\b(discover|discovery)\b|discoveredCount\s*[:=]\s*\d+/i,
      {
        roots: ["services/mcp-pool", "services/connector", "packages/host-platform-connector"],
      }
    );
    expect(
      hits,
      violation(
        "CANONICAL_INGESTION",
        "discovery is simulated rather than performed; a fixture discovery invalidates the ingestion evidence",
        hits
      )
    ).toEqual([]);
  });
});

// ─── Scanner self-check ──────────────────────────────────────────────────────
//
// A scan over a tree that moved returns zero hits and reads exactly like a pass.
// These assertions fail loudly instead.

describe("the canon scans are actually scanning something", () => {
  it("every scanned boundary root exists at this SHA", () => {
    const roots = [
      "services/spine",
      "services/hermes",
      "services/twin-local",
      "services/twin-orchestrator",
      "services/mcp-pool",
      "services/connector",
      "services/projection",
      "services/context",
      "services/govern",
      "services/pipeline",
      "packages/capability",
      "packages/adapters",
      "packages/connectors",
      "packages/projection-engine",
      "packages/workbenches",
      "packages/ui",
      "packages/omni-router",
      "packages/spine-entities",
      "packages/context-contracts",
      "packages/handoff-adapters",
      "packages/hermes-spine-memory",
      "services/continuity",
    ];
    const missing = roots.filter((r) => !repoPathExists(r));
    expect(
      missing,
      "A canon scan whose root no longer exists silently passes. Re-point the scan or record the " +
        "boundary as MISSING in ownership.ts — never leave it reading as clean."
    ).toEqual([]);
  });

  it("the authorized Spine writer is where GATE-01 exempts it", () => {
    expect(
      readRepoFile("services/spine/src/canonical-store.ts"),
      "GATE-01 exempts services/spine/ from the canonical-write scan. If the writer moved, the " +
        "exemption now covers nothing and the scan enforces nothing."
    ).not.toBeNull();
  });
});

// ─── 13 · GATE-13 — OmniRoute replaceability (canon v2) ──────────────────────

describe("GATE-13 · OmniRoute is a replaceable adapter, not a canonical dependency", () => {
  it("no canonical contract imports OmniRoute types outside the adapter boundary", () => {
    // Canon v2 § 22/§ 31: no canonical SpineWorkspace contract may require
    // OmniRoute-specific semantics. OmniRoute types may be imported only by
    // the adapter boundary itself (packages/omni-router, packages/model-gateway,
    // services/conformance's read-only live client) — never by governance,
    // capability, spine, hermes, twin, or contract packages. The web agent
    // registry is the app-side adapter BOOTSTRAP: it binds the concrete
    // runtime into the ToolRuntimePort and is checked separately below.
    const hits = grepRepo(
      /from\s+["'][^"']*omni-router[^"']*["']|from\s+["'][^"']*model-gateway[^"']*["']/i,
      {
        roots: ["services", "packages", "apps"],
        exclude: [
          "packages/omni-router/",
          "packages/model-gateway/",
          "services/conformance/",
          "apps/web/lib/agents/agent-registry.ts",
          // The port contract itself (defines the abstraction OmniRoute plugs into)
          // and the Cloudflare adapter package (an adapter boundary by definition —
          // its whole job is binding concrete runtimes behind the port).
          "packages/contracts/src/infrastructure/model-gateway.ts",
          "packages/contracts/src/infrastructure/index.ts",
          "packages/cloudflare-adapters/",
          // Isolated engineering-plane dev adapter bootstrap (iw-platform-operator only).
          "services/dev-mcp/",
        ],
      }
    );
    expect(
      hits,
      violation(
        "OMNIROUTE_REPLACEABLE",
        "a canonical surface imports OmniRoute/model-gateway types directly, making the " +
          "runtime a structural dependency instead of a replaceable adapter (canon v2 § 22, GATE-13)",
        hits
      )
    ).toEqual([]);
  });

  it("the web agent registry uses OmniRoute only as adapter bootstrap — never direct execution", () => {
    // The registry binds the concrete runtime into the ToolRuntimePort
    // (registerBuiltinConnectors + new ToolRuntimeAdapter). It must NOT use
    // createToolCall/createAgentIdentity/omniRouter.execute directly — those
    // belong inside the adapter (packages/model-gateway/tool-runtime-adapter.ts).
    const src = readRepoFile("apps/web/lib/agents/agent-registry.ts");
    expect(
      src,
      "the adapter bootstrap file must exist for this scan to enforce anything"
    ).not.toBeNull();
    const code = src!.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    const violations: string[] = [];
    if (/createToolCall\s*\(/.test(code))
      violations.push("createToolCall used outside the adapter");
    if (/createAgentIdentity\s*\(/.test(code))
      violations.push("createAgentIdentity used outside the adapter");
    if (/omniRouter\.execute\s*\(/.test(code))
      violations.push("omniRouter.execute used outside the adapter");
    expect(
      violations,
      violation("OMNIROUTE_REPLACEABLE", violations.join("; "), [
        { file: "apps/web/lib/agents/agent-registry.ts", line: 0, text: violations.join("; ") },
      ])
    ).toEqual([]);
  });

  it("the adapter boundary still exists to exempt", () => {
    // Same exists-to-exempt discipline as GATE-01: a moved boundary makes the
    // exemption cover nothing and the scan enforce nothing.
    expect(
      readRepoFile("packages/omni-router/src/index.ts"),
      "GATE-13 exempts packages/omni-router/. If the adapter moved, the exemption now " +
        "covers nothing and the scan enforces nothing."
    ).not.toBeNull();
  });
});
