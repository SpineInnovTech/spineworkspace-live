/**
 * Stop-ship invariants — the canon, expressed as machine-checkable statements.
 *
 * Each entry cites the canonical source it enforces. If an invariant here
 * disagrees with the canon, the canon wins and this file is the bug.
 *
 * Severity:
 *   stop-ship — the system must not deploy while this fails
 *   material  — degrades correctness or cost materially; fix before scale
 */

export type Severity = "stop-ship" | "material";

/**
 * Authority status of a citation.
 *   verified   — the quote was located in a document under docs/canonical/
 *   unverified — the quote is believed correct but its controlling source is not yet confirmed
 *
 * `unverified` is BLOCKING for stop-ship invariants. A monitoring or provenance
 * gap must not become an authorization bypass.
 */
export type AuthorityStatus = "verified" | "unverified";

export interface Invariant {
  id: string;
  statement: string;
  /** Verbatim canonical law this enforces. */
  canon: string;
  /** Repo-relative path of the controlling document, under the precedence order below. */
  source: string;
  /** Section or clause within that document. */
  clause?: string;
  authority: AuthorityStatus;
  severity: Severity;
  /**
   * Keys of invariants this entry delegates enforcement to, rather than duplicating it.
   *
   * A gate that reuses an invariant asserts nothing of its own for that dimension: the
   * named invariant's static and live checks are the enforcement. Duplicating the check
   * here would let the two drift and turn one canon law into two disagreeing gates.
   */
  reuses?: readonly (keyof typeof INVARIANTS)[];
}

/**
 * Source precedence, quoted from docs/canonical/FOUNDER-CANON-2026-08-31.md § 0.1.
 * A citation is only controlling if it sits at the highest level that speaks to the point.
 *
 *   1. Founder decisions dated 31 August 2026 and the latest project conversations
 *   2. Late-August SpineWorkspace consolidation decisions and master-system visual
 *   3. 1 August 2026 GitHub canonical freeze — implementation baseline, where not superseded
 *   4. Earlier canonical/downstream architecture documents and code
 *   5. External 2026 market research — validation only
 *
 * Consequences for this file:
 *   - docs/canonical/ is the authority location. apps/docs/_archive/ is level 4 at best.
 *   - A document titled "canonical", "final" or "frozen" earns no precedence from its title.
 *   - docs/canonical/adr/ carries dated decisions that can supersede any of the above.
 */
export const PRECEDENCE_ROOT = "docs/canonical/";
export const ARCHIVE_PATHS = ["apps/docs/_archive/", "apps/web/public/docs/archive/"] as const;

export const INVARIANTS: Record<string, Invariant> = {
  MODEL_CONTRACT: {
    id: "INV-01",
    statement:
      "A route whose name asserts a concrete model family must resolve within that family, or return an explicit error.",
    canon:
      "OmniRoute failure: use an approved fallback and record degradation; never silently use an incompatible model.",
    source: "docs/canonical/ — controlling document not yet confirmed",
    clause: "failure boundaries",
    authority: "unverified",
    severity: "stop-ship",
  },
  FAIL_CLOSED: {
    id: "INV-02",
    statement:
      "When the required capability floor cannot be satisfied, routing returns an error or queues for human decision. It never substitutes a lower-capability route.",
    canon: "Governance returns: allowed / approval_required / blocked / indeterminate. Indeterminate fails closed.",
    source: "docs/canonical/ — controlling document not yet confirmed",
    clause: "capability framework and governance",
    authority: "unverified",
    severity: "stop-ship",
  },
  UNKNOWN_EXCLUDED: {
    id: "INV-03",
    statement:
      "A model with unknown or absent capability metadata is excluded from candidate selection. Unknown is never treated as satisfying a requirement.",
    canon: "Model availability ≠ execution authority.",
    source: "docs/canonical/ — controlling document not yet confirmed",
    clause: "governance and security invariants",
    authority: "unverified",
    severity: "stop-ship",
  },
  RESOLUTION_DISCLOSED: {
    id: "INV-04",
    statement:
      "Every routed response discloses the provider and model that actually served it, and any fallback depth, to the caller and the run record.",
    canon:
      "Verified closure. Provider success is not completion. The loop closes only after re-ingestion, verification, reconciliation, governed Spine update and rehydration of both Workbenches.",
    source: "docs/canonical/FOUNDER-CANON-2026-08-31.md",
    clause: "§ 0.3.11",
    authority: "verified",
    severity: "stop-ship",
  },
  TOOL_BUDGET: {
    id: "INV-05",
    statement:
      "The tool surface presented for a task is scoped to that task's declared capabilities and stays within a declared byte budget.",
    canon:
      "The MCP Hub deduplicates tools, applies dynamic projection filtering, anchors calls to entity, work, memory, and policy.",
    source: "docs/canonical/ — controlling document not yet confirmed; MCP Pool is a retained contract per FOUNDER-CANON § 0.2",
    clause: "host plugins and MCP",
    authority: "unverified",
    severity: "material",
  },
  NO_SILENT_ERROR: {
    id: "INV-06",
    statement:
      "Catalog, capability and routing failures are surfaced. No empty catch swallows a resolution error into a silent fallback.",
    canon:
      "Context failure: return stale, partial, or unavailable context; do not silently provide high-impact ungrounded advice.",
    source: "docs/canonical/ — controlling document not yet confirmed",
    clause: "failure boundaries",
    authority: "unverified",
    severity: "stop-ship",
  },
  CREDENTIAL_REDACTION: {
    id: "INV-07",
    statement:
      "Credential redaction is enabled before any request or response artifact is persisted to disk.",
    canon:
      "Provider credentials remain behind governed connector or host bindings; they are not copied into model prompts, agent manifests, browser clients, or continuity payloads.",
    source: "docs/canonical/ — controlling document not yet confirmed",
    clause: "One Auth",
    authority: "unverified",
    severity: "stop-ship",
  },
  SINGLE_ROUTER: {
    id: "INV-08",
    statement:
      "The Capability Fabric emits a route profile plus required capabilities. It does not select a concrete provider/model — that is OmniRoute's responsibility.",
    canon:
      "No monolithic AI Orchestrator. Cognition, model routing, agent runtime, capability resolution, authority and execution remain separated across Twin, model/inference routing, ADK, Capability Fabric, Governance and Hermes.",
    source: "docs/canonical/FOUNDER-CANON-2026-08-31.md",
    clause: "§ 0.3.10",
    authority: "verified",
    severity: "stop-ship",
  },

  // ───────────────────────────────────────────────────────────────────────────
  // GATE-01 … GATE-12 — the twelve mandatory conformance gates.
  //
  // Canon quotes below are verbatim from the locked canon's "Running-code
  // conformance gates" list, which enumerates exactly these twelve. That
  // document is the highest authority for this program (see
  // .kiro/specs/runtime-canon-conformance/requirements.md, Introduction), so
  // these citations are `verified`: each was located in the controlling file at
  // the audited SHA, not believed-correct-from-memory.
  //
  // Where a gate's enforcement already exists as an INV-* check it is declared
  // in `reuses` and NOT re-implemented. See GATE_REUSE below.
  // ───────────────────────────────────────────────────────────────────────────

  SPINE_AUTHORITY: {
    id: "GATE-01",
    statement:
      "Canonical business state is written only through the promotion path into services/spine/src/canonical-store.ts. Hermes, Twin, UI, capability implementations and raw SQL are not canonical writers.",
    canon:
      "Spine authority: Spine remains the authority for canonical business context; no provider, model, agent, workflow, Workbench, bridge, or registry becomes a competing source of organizational truth.",
    source: ".kiro/steering/integratewise-locked-canon.md",
    clause: "Running-code conformance gates § 1",
    authority: "verified",
    severity: "stop-ship",
  },
  CANONICAL_INGESTION: {
    id: "GATE-02",
    statement:
      "Operational reality reaches Spine only through Source → Authorized Connection → Loader → Normalizer → Entity Resolution → Governance/Promotion Evaluation → Spine → Projection. No stage is bypassed and no fixture stands in for a stage.",
    canon:
      "Canonical ingestion: operational information enters through `External Source → Authorized Connection → Loader → Normalizer → Entity Resolution → Governance / Promotion Evaluation → Spine → Projection / Workbench`; no operational writer bypasses this path.",
    source: ".kiro/steering/integratewise-locked-canon.md",
    clause: "Running-code conformance gates § 2",
    authority: "verified",
    severity: "stop-ship",
  },
  UNIFIED_CONTINUITY: {
    id: "GATE-03",
    statement:
      "Human, Organization and AI continuity are governed scopes of the one Spine. No separate memory database or parallel continuity store holds independent authority.",
    canon:
      "Unified continuity: Human, Organization, and AI continuity remain governed scopes within the one Spine rather than separate memory products or stores with independent authority.",
    source: ".kiro/steering/integratewise-locked-canon.md",
    clause: "Running-code conformance gates § 3",
    authority: "verified",
    severity: "stop-ship",
  },
  OMNIROUTE_REUSE: {
    id: "GATE-04",
    statement:
      "Model, agent, provider and MCP routing is served by the vendored OmniRoute runtime. The Capability Fabric emits a route profile, never a concrete model.",
    canon:
      "OmniRoute reuse: IntegrateWise leverages OmniRoute for existing generic model, agent, AI-provider, and MCP routing instead of recreating those facilities.",
    source: ".kiro/steering/integratewise-locked-canon.md",
    clause: "Running-code conformance gates § 4",
    authority: "verified",
    severity: "stop-ship",
    reuses: ["SINGLE_ROUTER"],
  },
  FEDERATED_CONNECTIVITY: {
    id: "GATE-05",
    statement:
      "MCP Pool federates registration metadata, manifests, health and routing metadata only. Capability identity resolution stays with the Capability Fabric, and one source registers once.",
    canon:
      "Federated connectivity: MCP Pool federates only MCP source-registration metadata, manifests, health, and routing/invocation metadata; the enterprise/Spine registry owns canonical capability identity, and Capability Fabric performs enterprise capability resolution.",
    source: ".kiro/steering/integratewise-locked-canon.md",
    clause: "Running-code conformance gates § 5",
    authority: "verified",
    severity: "stop-ship",
  },
  SEMANTIC_SPINE_INTERFACE: {
    id: "GATE-06",
    statement:
      "Spine Tools expose business-semantic operations with evidence and provenance. No storage-shaped tool (get_d1_row, read_kv, query_vector, get_embedding) and no raw SQL is reachable from runtime, model or agent code.",
    canon:
      "Semantic Spine interface: IW Business Context Spine Tools expose business semantics and governed context rather than physical storage, retrieval, embedding, cache, or provider-schema internals.",
    source: ".kiro/steering/integratewise-locked-canon.md",
    clause: "Running-code conformance gates § 6",
    authority: "verified",
    severity: "stop-ship",
  },
  BRIDGE_BOUNDARY: {
    id: "GATE-07",
    statement:
      "The Continuity Bridge exchanges governed context, capabilities and continuity. It never exchanges raw credentials or provider sessions, and never durably owns canonical continuity.",
    canon:
      "Bridge boundary: Continuity Bridge exchanges authorized capabilities, context, normalized results, and continuity without becoming another data silo, credential store, source of truth, or owner/durable preserver of canonical continuity; persistence requires governed Spine writers.",
    source: ".kiro/steering/integratewise-locked-canon.md",
    clause: "Running-code conformance gates § 7",
    authority: "verified",
    severity: "stop-ship",
    reuses: ["CREDENTIAL_REDACTION"],
  },
  PROVIDER_INDEPENDENT_CAPABILITIES: {
    id: "GATE-08",
    statement:
      "Capability identity and plane classification belong to the enterprise capability, not to the vendor that executes it. No vendor-keyed capability id and no provider-specific business-context API.",
    canon:
      "Provider-independent capabilities: Capability Framework/Fabric resolves enterprise-owned capability identities independently of execution provider, with plane classification applied to each capability rather than each vendor.",
    source: ".kiro/steering/integratewise-locked-canon.md",
    clause: "Running-code conformance gates § 8",
    authority: "verified",
    severity: "stop-ship",
  },
  EXECUTION_RESPONSIBILITY: {
    id: "GATE-09",
    statement:
      "Twin proposes, Fabric resolves, Plan Builder drafts, Governance authorizes that exact plan version, Hermes coordinates, adapters execute. No component collapses two of these roles, and approval binds to ExecutionPlan.planHash.",
    canon:
      "Execution responsibility: Twin proposes, Capability Fabric resolves, Plan Builder drafts the exact ExecutionPlan version, the Governance / approval of that exact plan version gate authorizes that draft, the approved immutable/versioned ExecutionPlan gates Hermes, Hermes coordinates execution, and Runtime Adapters/tools execute. No component bypasses these ownership boundaries.",
    source: ".kiro/steering/integratewise-locked-canon.md",
    clause: "Running-code conformance gates § 9",
    authority: "verified",
    severity: "stop-ship",
    reuses: ["FAIL_CLOSED", "UNKNOWN_EXCLUDED"],
  },
  GOVERNED_PROMOTION: {
    id: "GATE-10",
    statement:
      "Promotion derives `promotable` from the reconciliation state, preserves immutable provenance, spawns a linked operational record rather than transforming the cognitive one, and resolves to exactly one of PROMOTE, HOLD, REJECT, NO_OP.",
    canon:
      "Governed promotion and provenance: cognitive-to-operational promotion follows the defined approval membrane, preserves immutable origin/evidence/approval metadata, and spawns linked operational records rather than transforming cognitive records.",
    source: ".kiro/steering/integratewise-locked-canon.md",
    clause: "Running-code conformance gates § 10",
    authority: "verified",
    severity: "stop-ship",
  },
  CLOSED_OUTCOME_LOOP: {
    id: "GATE-11",
    statement:
      "Completion is set only after independent verification and reconciliation. A provider ACK or HTTP 2xx sets `submitted` / `verification_pending`, never `completed`, and no mock adapter is reachable on a certification path.",
    canon:
      "Closed outcome loop: meaningful execution outcomes follow `External Provider / System → Verification → Reconciliation → Loader → Normalizer → Governed Promotion Evaluation → Spine → Projection / Workbench refresh`; transport success alone never establishes truth.",
    source: ".kiro/steering/integratewise-locked-canon.md",
    clause: "Running-code conformance gates § 11",
    authority: "verified",
    severity: "stop-ship",
  },
  ECOSYSTEM_FIRST: {
    id: "GATE-12",
    statement:
      "Usable ecosystem models, agents, MCPs, workflows, provider APIs and runtimes are reused or federated. No second generic router, marketplace, memory product or connector-per-workbench is built.",
    canon:
      "Existing ecosystem first: usable tools, agents, models, MCPs, workflows, gstack capabilities, extensions, superpowers, provider APIs, and execution runtimes are reused or federated rather than rebuilt.",
    source: ".kiro/steering/integratewise-locked-canon.md",
    clause: "Running-code conformance gates § 12",
    authority: "verified",
    severity: "material",
  },
};

/**
 * The twelve mandatory gates, in canon order. Anything outside this list is an
 * INV-* invariant, not a gate, and does not carry gate evidence requirements.
 */
export const GATE_KEYS = [
  "SPINE_AUTHORITY",
  "CANONICAL_INGESTION",
  "UNIFIED_CONTINUITY",
  "OMNIROUTE_REUSE",
  "FEDERATED_CONNECTIVITY",
  "SEMANTIC_SPINE_INTERFACE",
  "BRIDGE_BOUNDARY",
  "PROVIDER_INDEPENDENT_CAPABILITIES",
  "EXECUTION_RESPONSIBILITY",
  "GOVERNED_PROMOTION",
  "CLOSED_OUTCOME_LOOP",
  "ECOSYSTEM_FIRST",
] as const satisfies readonly (keyof typeof INVARIANTS)[];

/**
 * Enforcement a gate delegates to an existing invariant instead of duplicating.
 *
 * These are the reuses the design names explicitly:
 *   GATE-04 → INV-08 (SINGLE_ROUTER)      — one router; Fabric emits a profile
 *   GATE-09 → INV-02/INV-03 (FAIL_CLOSED) — unmet floor / unknown capability fail closed
 *   GATE-07 → INV-07 (CREDENTIAL_REDACTION) — the credential half of the Bridge boundary
 */
export const GATE_REUSE: Readonly<Record<string, readonly string[]>> = Object.freeze({
  "GATE-04": ["INV-08"],
  "GATE-07": ["INV-07"],
  "GATE-09": ["INV-02", "INV-03"],
});

/** Canonical route profiles agents may request. Anything else is drift. */
export const ROUTE_PROFILES = [
  "fast-interactive",
  "reasoning-standard",
  "reasoning-deep",
  "engineering-standard",
  "mcp-tool-use",
  "sentinel-economy",
  "research-cited",
] as const;

/** Byte ceiling for the tool surface on a single governed request. */
export const TOOL_SURFACE_BUDGET_BYTES = 32_768;

export function describeFailure(key: keyof typeof INVARIANTS, detail: string): string {
  const inv = INVARIANTS[key];
  const cite = inv.clause ? `${inv.source} ${inv.clause}` : inv.source;
  return [
    "",
    `${inv.id} (${inv.severity}) VIOLATED — ${inv.statement}`,
    `  canon:     "${inv.canon}"`,
    `  source:    ${cite}`,
    `  authority: ${inv.authority}${inv.authority === "unverified" ? "  ← citation not yet confirmed against docs/canonical/" : ""}`,
    `  found:     ${detail}`,
    "",
  ].join("\n");
}

/** Invariants whose controlling source has not been confirmed. Blocking for stop-ship. */
export function unverifiedCitations(): Invariant[] {
  return Object.values(INVARIANTS).filter((i) => i.authority === "unverified");
}

/** The twelve mandatory gates, resolved from the register in canon order. */
export function gates(): Invariant[] {
  return GATE_KEYS.map((k) => INVARIANTS[k]);
}

/**
 * Gates that may not be marked PASS: a stop-ship gate whose controlling citation
 * is not confirmed. The canon's own rule — a provenance gap must not become an
 * authorization bypass — applies to the gates exactly as it does to INV-*.
 */
export function blockingGates(): Invariant[] {
  return gates().filter((g) => g.severity === "stop-ship" && g.authority === "unverified");
}
