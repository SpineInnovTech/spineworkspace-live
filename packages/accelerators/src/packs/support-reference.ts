import type { AcceleratorManifest } from "../types";

/**
 * REFERENCE DOMAIN ACCELERATOR — Support / Customer Success.
 *
 * This is the worked example of the full accelerator contract. It exists so the
 * remaining packs have a concrete target: every one of the twelve conformance
 * dimensions is populated, using the refund scenario as the acceptance case.
 *
 * It encodes what the domain *means* and how people work in it. It does not
 * define a Workbench shell — projections compose inside the one Workbench.
 */
export const SupportReferenceAccelerator: AcceleratorManifest = {
  id: "accel-support-reference-001",
  name: "Support & Customer Success (reference)",
  version: "1.0.0",
  type: "vertical",
  description:
    "Reference accelerator demonstrating the complete domain contract: ontology, work, context, memory, governance, capabilities, acceptance and Twin boundaries.",

  vertical: "saas",
  roles_supported: ["support_associate", "support_manager", "csm"],
  tools_supported: ["zendesk", "hubspot", "stripe", "slack", "gmail"],

  terminology: {
    case: "ticket",
    account: "customer",
    commitment: "promise to customer",
    signal: "risk flag",
  },

  entity_models: [
    {
      name: "case",
      description: "A customer request requiring resolution.",
      fields: [
        { name: "case_id", type: "string", required: true },
        { name: "status", type: "string", required: true },
        { name: "priority", type: "string" },
        { name: "sla_due_at", type: "date" },
        { name: "requested_outcome", type: "string" },
        { name: "account", type: "relation", ref: "account" },
      ],
    },
    {
      name: "account",
      description: "The customer relationship a case belongs to.",
      fields: [
        { name: "account_id", type: "string", required: true },
        { name: "lifecycle_stage", type: "string" },
        { name: "contract_terms", type: "json" },
        { name: "renewal_date", type: "date" },
      ],
    },
  ],

  work_types: [
    {
      id: "resolve_case",
      name: "Resolve a customer case",
      entity: "case",
      states: ["new", "investigating", "awaiting_customer", "awaiting_approval", "resolved"],
      capabilities: ["reply_to_customer", "update_ticket", "propose_refund"],
      owner_roles: ["support_associate"],
    },
    {
      id: "approve_refund",
      name: "Approve a proposed refund",
      entity: "case",
      states: ["awaiting_approval", "approved", "rejected"],
      capabilities: ["approve_refund", "reject_refund"],
      owner_roles: ["support_manager"],
    },
  ],

  context_assembly: [
    {
      applies_to: "resolve_case",
      include_entities: ["account", "subscription", "invoice", "payment", "prior_cases"],
      include_evidence: [
        "ticket_messages",
        "invoice_record",
        "product_telemetry",
        "policy_reference",
      ],
      lookback: "180d",
      max_items: 50,
    },
  ],

  memory_classifications: [
    {
      category: "decision",
      description: "A refund granted or denied, with its rationale.",
      requires_approval: true,
      retention: "7y",
    },
    {
      category: "commitment",
      description: "A promise made to a customer in a reply.",
      requires_approval: true,
      retention: "3y",
    },
    {
      category: "scratch",
      description: "Draft reasoning while investigating; never organizational memory.",
      requires_approval: false,
      retention: "session",
    },
  ],

  signals: [
    {
      name: "refund_on_at_risk_account",
      source: "computed",
      description: "A refund is requested on an account already flagged for renewal risk.",
      logic: "case.type == 'refund' AND account.renewal_risk == true",
      trigger: "event",
    },
  ],

  policies: {
    refund_requires_approval_above: 500,
    approver_role: "support_manager",
    prohibited_without_evidence: ["propose_refund"],
  },

  capability_mappings: {
    resolve_case: ["reply_to_customer", "update_ticket", "request_information"],
    approve_refund: ["execute_refund", "update_crm", "notify_customer"],
  },

  views: {
    support_associate: {
      description: "Assigned cases and the active work surface.",
      modules_enabled: ["queue", "case_record", "communications", "evidence", "timeline"],
      actions_allowed: ["reply_to_customer", "update_ticket", "propose_refund"],
    },
    support_manager: {
      description: "Team queues, approvals and SLA exceptions.",
      modules_enabled: ["team_queue", "approvals", "sla_risk", "timeline"],
      actions_allowed: ["approve_refund", "reject_refund", "reassign_case"],
    },
  },

  acceptance: [
    {
      id: "refund-on-at-risk-account",
      scenario:
        "A refund request arrives on an account flagged for renewal risk; the associate has no refund authority above $500.",
      expects_context: [
        "case",
        "account",
        "subscription",
        "payment_history",
        "prior_cases",
        "refund_policy",
      ],
      expects_capability: "propose_refund",
      requires_approval: true,
    },
    {
      id: "refund-below-threshold",
      scenario: "A $40 refund on a healthy account, within the associate's authority.",
      expects_capability: "execute_refund",
      requires_approval: false,
    },
  ],

  twin: {
    guidance:
      "Reconstruct why the customer is asking, cite the evidence behind the account's history, and state the applicable policy before recommending an outcome.",
    required_evidence: ["invoice_record", "prior_refund_decisions", "refund_policy"],
    approval_required_actions: ["execute_refund", "issue_credit"],
    prohibited_claims: [
      "that a refund was issued without a provider receipt",
      "that a policy exception was granted without an approval record",
    ],
  },
};
