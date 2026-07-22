// packages/spine-schema/src/entities.ts

export type RootConcept =
  | "Organization"
  | "Workspace"
  | "Person"
  | "Team"
  | "Process"
  | "Project"
  | "Objective"
  | "Outcome"
  | "Asset"
  | "Knowledge"
  | "Decision"
  | "Policy"
  | "Capability"
  | "Signal"
  | "Memory"
  | "Conversation";

export type EntityPrefix =
  | "org_"
  | "wsp_"
  | "usr_"
  | "team_"
  | "proc_"
  | "prj_"
  | "obj_"
  | "out_"
  | "ast_"
  | "knw_"
  | "dec_"
  | "pol_"
  | "cap_"
  | "sig_"
  | "mem_"
  | "conv_";

export const ROOT_CONCEPTS: Record<RootConcept, { prefix: EntityPrefix; description: string }> = {
  Organization: { prefix: "org_", description: "Legal entity owning the tenant" },
  Workspace: { prefix: "wsp_", description: "Bounded context inside Organization" },
  Person: { prefix: "usr_", description: "First-class human" },
  Team: { prefix: "team_", description: "Durable grouping of Persons" },
  Process: { prefix: "proc_", description: "Repeatable set of capabilities" },
  Project: { prefix: "prj_", description: "Temporary initiative with timeline" },
  Objective: { prefix: "obj_", description: "Measurable goal" },
  Outcome: { prefix: "out_", description: "Evidence-verified result" },
  Asset: { prefix: "ast_", description: "Durable resource" },
  Knowledge: { prefix: "knw_", description: "Curated institutional memory" },
  Decision: { prefix: "dec_", description: "Governance-approved choice" },
  Policy: { prefix: "pol_", description: "Declarative rule" },
  Capability: { prefix: "cap_", description: "Declarable action on the fabric" },
  Signal: { prefix: "sig_", description: "Derived delta with score" },
  Memory: { prefix: "mem_", description: "Captured observation with lifecycle" },
  Conversation: { prefix: "conv_", description: "Twin ↔ User dialog" },
};

export type EntityStatus = "draft" | "active" | "archived" | "suppressed";

export interface EntityEnvelope {
  canonical_id: string;
  entity_type: RootConcept;
  tenant_id: string;
  version: number;
  status: EntityStatus;
  scope: Record<string, unknown>;
  data: Record<string, unknown>;
  relationships: RelationshipEdge[];
  metadata: Record<string, unknown>;
  provenance: Record<string, unknown>;
}

export interface RelationshipEdge {
  source_id: string;
  target_id: string;
  relationship_type: string;
  valid_from?: string;
  valid_until?: string;
  metadata?: Record<string, unknown>;
  confidence?: number;
}
