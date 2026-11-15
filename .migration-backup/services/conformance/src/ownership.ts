/**
 * Component ownership matrix — canon boundary → the repo path that owns it.
 *
 * The canon's *Locked ownership boundary* table names responsibilities, not files.
 * This module binds each one to a path in this repository so the binding is
 * machine-checkable: `ownership.test.ts` asserts every path here exists at the
 * audited SHA, and a path that stops existing fails the suite instead of quietly
 * turning a documented boundary into an unenforced one.
 *
 * `status` is the conformance classification of the BINDING — whether the named
 * path demonstrably owns the canonical responsibility — not of the component's
 * runtime behaviour. Runtime behaviour is classified per-requirement in the
 * Verification Matrix and never rises above UNVERIFIED from code presence alone.
 *
 * Canon: ".kiro/steering/spineworkspace-locked-canon.md", § Locked ownership boundary.
 */

/**
 * The seven implementation-classification statuses (requirements.md § Glossary).
 * DUPLICATE and STALE exist so a split or obsolete owner is recorded as a finding
 * rather than silently normalised into whatever the code happens to do.
 */
export type OwnershipStatus =
  | "CONFORMANT"
  | "PARTIAL"
  | "NON-CONFORMANT"
  | "MISSING"
  | "STALE"
  | "DUPLICATE"
  | "UNVERIFIED";

export interface OwnershipEntry {
  /** Canonical component name, as the canon spells it. */
  component: string;
  /** What the canon assigns this component. */
  owns: string;
  /** What the canon forbids it from owning. */
  mustNotOwn: string;
  /** Repo-relative paths that own the responsibility at the audited SHA. */
  paths: readonly string[];
  status: OwnershipStatus;
  /** Why the status is what it is. Required for anything that is not CONFORMANT. */
  note?: string;
}

export const OWNERSHIP: readonly OwnershipEntry[] = [
  {
    component: "Spine",
    owns: "Authoritative business truth; Human/Org/AI continuity",
    mustNotOwn: "Execution, routing, projection authority",
    paths: [
      "services/spine/src/canonical-store.ts",
      "services/spine/src/entity-store.ts",
      "services/spine/src/neon-workbench.ts",
      "services/spine/src/schema.sql.ts",
      "packages/spine-entities",
      "packages/spine-schema",
      "packages/spine-network",
    ],
    status: "UNVERIFIED",
    note: "Code present. Sole-writer behaviour is proven by GATE-01 static + live evidence, not by path existence.",
  },
  {
    component: "Loader",
    owns: "Acquisition/ingestion of reality and reconciled outcomes",
    mustNotOwn: "Canonical store",
    paths: ["services/loader", "packages/loader"],
    status: "UNVERIFIED",
    note: "Code present. Direct-write absence is GATE-02 evidence.",
  },
  {
    component: "Normalizer",
    owns: "Provider-independent canonical meaning",
    mustNotOwn: "Internal business model determined by provider schema",
    paths: ["services/normalizer", "packages/normalizer"],
    status: "UNVERIFIED",
    note: "Code present. Provider-independence is GATE-02/GATE-08 evidence.",
  },
  {
    component: "Entity Resolution / Mapping Plane",
    owns: "Resolve source records to exactly one canonical entity",
    mustNotOwn: "Governed promotion, Spine write",
    paths: [
      "services/pipeline/src/normalizer/identity-mapper.ts",
      "services/pipeline/src/normalizer/identity-resolution-api.ts",
      "services/pipeline/src/canonical/mapping-resolver.ts",
      "packages/spine-schema/src/account-entity-fabric.ts",
    ],
    status: "PARTIAL",
    // Resolves design.md's `Code present: UNVERIFIED` on this row (RCC-REPO-01 AC2).
    note:
      "Module boundary CONFIRMED: identity-mapper.ts carries resolution (generateSignature, " +
      "calculateMatchConfidence, mergeEntities) and mapping-resolver.ts carries the Mapping Plane. " +
      "PARTIAL because ER determinism and the one-source-id→one-Account guarantee are not yet " +
      "runtime-verified (RCC-PIPE-01). account-entity-fabric.ts states the guarantee as a tested " +
      "contract (ADR-2026-11-13-03); the pipeline does not call it yet (gap G-44).",
  },
  {
    component: "Spine Tools",
    owns: "Governed semantic interface Runtime ↔ Spine",
    mustNotOwn: "Storage details, truth authority",
    paths: [
      "services/context",
      "services/context-fetch",
      "packages/context",
      "packages/context-contracts",
    ],
    status: "PARTIAL",
    // Resolves design.md's `Code present: UNVERIFIED` on this row (RCC-REPO-01 AC2).
    note:
      "Tool surface NOT confirmed in services/context: src/index.ts exposes a single " +
      "resolveContextFrame() and none of the canon's named business-semantic operations " +
      "(get_account_context, get_work_context, get_commitments, …). The addressable tool surface " +
      "must be located and bound before RCC-TOOLS-01 can rise above UNVERIFIED.",
  },
  {
    component: "SpineWorkspace Runtime / OmniRoute",
    owns: "Model/agent/MCP/tool/capability routing substrate",
    mustNotOwn: "Truth authority",
    paths: ["packages/omni-router", "packages/model-gateway"],
    status: "PARTIAL",
    note: "Code present; INV-08 (single router) is the existing static enforcement. GATE-04 reuses it.",
  },
  {
    component: "Capability Fabric",
    owns: "Resolve enterprise capability identity → executable source",
    mustNotOwn: "Truth, execution, authority",
    paths: [
      "packages/capability/src/fabric.ts",
      "packages/capability/src/registry.ts",
      "packages/capability/src/catalog.ts",
    ],
    status: "UNVERIFIED",
  },
  {
    component: "Twin",
    owns: "Reason over governed evidence; produce proposals",
    mustNotOwn: "Truth, storage, authorization, execution",
    paths: ["services/twin-local", "services/twin-orchestrator"],
    status: "UNVERIFIED",
  },
  {
    component: "Governance",
    owns: "Authority, policy, approval, promotion decisions",
    mustNotOwn: "Reasoning, execution, capability resolution",
    paths: ["services/govern/src/index.ts", "packages/capability/src/governance.ts"],
    status: "UNVERIFIED",
  },
  {
    component: "ExecutionPlan",
    owns: "Immutable/versioned representation of approved work",
    mustNotOwn: "Mutation after approval",
    paths: ["packages/capability/src/execution-plan.ts"],
    status: "UNVERIFIED",
  },
  {
    component: "Hermes",
    owns: "Coordinate approved execution (RECEIVE → … → REPORT)",
    mustNotOwn: "Semantic resolution, governance, Spine mutation, model selection",
    paths: [
      "services/hermes/src/orchestrator.ts",
      "services/hermes/src/execution-engine.ts",
      "services/hermes/src/authority.ts",
      "services/hermes/src/connector-adapter.ts",
    ],
    status: "UNVERIFIED",
  },
  {
    component: "Runtime Adapters / Tools",
    owns: "Perform authorized external operations",
    mustNotOwn: "Authority decisions",
    paths: [
      "services/hermes/src/connector-adapter.ts",
      "services/hermes/src/mcp-pool-adapter.ts",
      "services/connector",
      "packages/connectors",
      "packages/adapters",
    ],
    status: "UNVERIFIED",
  },
  {
    component: "Verification / Reconciliation",
    owns: "Establish what actually happened; emit outcome for re-ingestion",
    mustNotOwn: "Truth authority",
    paths: [
      "packages/capability/src/reconciliation.ts",
      "services/connector-sync",
      "services/webhook-ingress",
    ],
    status: "UNVERIFIED",
  },
  {
    component: "Workbench / Projection",
    owns: "Human-facing projection",
    mustNotOwn: "Truth authority, parallel store",
    paths: [
      "services/projection",
      "packages/projection-engine",
      "packages/projection-contracts",
      "packages/workbenches",
      "packages/workbench-config",
    ],
    status: "UNVERIFIED",
  },
  {
    component: "IW-One-Auth / Gateway",
    owns: "Identity, tenant, role, scope, grants",
    mustNotOwn: "Downstream provider authority",
    paths: ["services/gateway", "packages/auth", "packages/rbac"],
    status: "UNVERIFIED",
    note:
      "packages/auth/rbac (as named in the reconciled baseline) does not exist; packages/rbac is the " +
      "canon-correct owner. Recorded as a naming clarification, not a gap (RCC-REPO-01 AC4).",
  },
  {
    component: "MCP Pool",
    owns: "MCP registration/manifest/health/routing metadata",
    mustNotOwn: "Organizational DB, capability resolution",
    paths: ["services/mcp-pool"],
    status: "UNVERIFIED",
  },
  {
    component: "Continuity Bridge",
    owns: "Runtime federation of capabilities/context/continuity",
    mustNotOwn: "Durable canonical continuity, credentials",
    paths: [
      "services/continuity/src/continuity-assembler.ts",
      "packages/hermes-spine-memory/src/client.ts",
      "packages/handoff-adapters",
    ],
    status: "PARTIAL",
    // Resolves design.md's `Code present: UNVERIFIED` on this row (RCC-REPO-01 AC2).
    note:
      "Split CONFIRMED: services/continuity/src/continuity-assembler.ts federates (assembleContinuity) " +
      "and packages/hermes-spine-memory/src/client.ts is the durable writer (CouchDbClient). Two open " +
      "findings: the durable writer targets CouchDB, which must be shown to be a governed Spine region " +
      "and not an independent authority (GATE-03); and continuity-assembler.ts declares its own " +
      "ContinuityBundle interface rather than the frozen @spineworkspace/context-contracts contract " +
      "(RCC-CTX-01 AC3, no context proliferation).",
  },
  {
    component: "IQ Hub",
    owns: "Assemble governed Evidence Bundle for reasoning",
    mustNotOwn: "Truth authority",
    paths: [
      "packages/context-contracts/src/entity360-formation.ts",
      "services/pipeline/src/spine/entity360-assembler.ts",
      "services/context-fetch/src/context-plan.ts",
    ],
    status: "DUPLICATE",
    // Resolves design.md's `Code present: UNVERIFIED` on this row (RCC-REPO-01 AC2).
    note:
      "Assembly module LOCATED but ownership is split: assembleEntity360 is defined twice — " +
      "packages/context-contracts/src/entity360-formation.ts:132 (pure, contract-owned) and " +
      "services/pipeline/src/spine/entity360-assembler.ts:76 (async, storage-bound). Two implementations " +
      "of one canonical responsibility is a DUPLICATE finding under RCC-REPO-01 AC3; the boundary is " +
      "not reassigned to match the code, it is repaired to a single owner.",
  },
  {
    component: "Conformance (validation)",
    owns: "Machine-checkable canon enforcement",
    mustNotOwn: "— (validation only; the gates land here)",
    paths: [
      "services/conformance/src/invariants.ts",
      "services/conformance/src/static.test.ts",
      "services/conformance/src/static-canon.test.ts",
      "services/conformance/src/live.test.ts",
      "services/conformance/src/authority.test.ts",
      "services/conformance/src/ownership.ts",
    ],
    status: "CONFORMANT",
    note: "GATE-01…12 and the twelve static canon scans are present at this SHA.",
  },
];

/**
 * Paths the reconciled baseline named that do not exist, with the canon-correct owner.
 *
 * These are naming clarifications, not gaps (RCC-REPO-01 AC4): the canonical
 * responsibility has an owner, the requested spelling does not. Recorded rather than
 * silently resolved so nobody re-derives the same absence as a missing component.
 */
export const NAMING_CLARIFICATIONS: readonly {
  requested: string;
  canonicalOwner: string;
  reason: string;
}[] = [
  {
    requested: "packages/continuity",
    canonicalOwner: "services/continuity + packages/hermes-spine-memory",
    reason:
      "Continuity is a governed scope of the one Spine, not a separate product. A packages/continuity " +
      "would be the separate memory product GATE-03 forbids.",
  },
  {
    requested: "packages/auth/rbac",
    canonicalOwner: "packages/rbac",
    reason: "RBAC is its own workspace package; it is not nested under packages/auth.",
  },
  {
    requested: "packages/bootstrap/config",
    canonicalOwner: "packages/bootstrap",
    reason: "Platform/config bootstrap is the package root; there is no config subpath.",
  },
];

/** Entries whose classification is a recorded conformance finding. */
export function findings(): OwnershipEntry[] {
  return OWNERSHIP.filter(
    (e) => e.status === "DUPLICATE" || e.status === "NON-CONFORMANT" || e.status === "STALE"
  );
}
