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
};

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
