/**
 * Canonical Handoff Package Schema (DECISION 22 / v3.7 external customer surface).
 *
 * Vendor-neutral contract for approved proposals dispatched to customer execution
 * environments. JSON adapter is the first implementation; MCP, OpenClaw, LangGraph,
 * Zapier, n8n adapters planned.
 */

import { z } from "zod";

// ─── Sub-schemas ────────────────────────────────────────────────────────────

export const GovernanceStampSchema = z.object({
  decision_id: z.string().uuid(),
  policy_id: z.string(),
  approver: z.string(),
  decided_at: z.string().datetime(),
  audit_id: z.string().uuid(),
});

export const EvidenceRefSchema = z.object({
  fact_id: z.string(),
  source_event_id: z.string().optional(),
  confidence: z.number().min(0).max(1).optional(),
});

export const SuccessCriterionSchema = z.object({
  id: z.string(),
  description: z.string(),
  verifiable: z.boolean(),
  expected: z.unknown().optional(),
});

// ─── Handoff Package (canonical contract) ───────────────────────────────────

export const HandoffPackageSchema = z.object({
  package_id: z.string().uuid(),
  proposal_id: z.string().uuid(),
  tenant_id: z.string(),
  tenant_class: z.enum(["customer_zero", "external"]),
  adapter_target: z.enum(["json", "mcp", "openclaw", "langgraph", "zapier", "n8n"]),
  action: z.object({
    kind: z.string(), // e.g. "create_record", "update_status", "send_message"
    target: z.string(), // e.g. "hubspot.contact"
    params: z.record(z.unknown()),
  }),
  evidence: z.array(EvidenceRefSchema),
  success_criteria: z.array(SuccessCriterionSchema),
  governance_stamp: GovernanceStampSchema,
  idempotency_key: z.string(),
  created_at: z.string().datetime(),
  expires_at: z.string().datetime(),
  state: z.enum([
    "PROPOSED",
    "APPROVED",
    "EXECUTING",
    "AWAITING_OUTCOME",
    "COMPLETED",
    "FAILED",
    "CANCELLED",
  ]),
});

export type HandoffPackage = z.infer<typeof HandoffPackageSchema>;
export type GovernanceStamp = z.infer<typeof GovernanceStampSchema>;
export type EvidenceRef = z.infer<typeof EvidenceRefSchema>;
export type SuccessCriterion = z.infer<typeof SuccessCriterionSchema>;

// ─── State Machine ──────────────────────────────────────────────────────────

export type HandoffState = HandoffPackage["state"];

/** Allowed state transitions per the async lifecycle state machine. */
export const ALLOWED_TRANSITIONS: Record<HandoffState, HandoffState[]> = {
  PROPOSED: ["APPROVED", "CANCELLED"],
  APPROVED: ["EXECUTING", "CANCELLED"],
  EXECUTING: ["AWAITING_OUTCOME", "FAILED", "CANCELLED"],
  AWAITING_OUTCOME: ["COMPLETED", "FAILED"],
  COMPLETED: [],
  FAILED: [],
  CANCELLED: [],
};

/** Validate a state transition is allowed. */
export function isValidTransition(from: HandoffState, to: HandoffState): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

// ─── Outcome Event ──────────────────────────────────────────────────────────

export const OutcomeEventSchema = z.object({
  id: z.string().uuid().optional(),
  handoff_id: z.string().uuid(),
  status: z.enum(["success", "failure", "partial"]),
  evidence: z
    .array(
      z.object({
        kind: z.string(),
        url: z.string().optional(),
        details: z.record(z.unknown()).optional(),
      })
    )
    .optional(),
  source: z.string(),
  idempotency_key: z.string(),
  occurred_at: z.string().datetime(),
});

export type OutcomeEvent = z.infer<typeof OutcomeEventSchema>;
