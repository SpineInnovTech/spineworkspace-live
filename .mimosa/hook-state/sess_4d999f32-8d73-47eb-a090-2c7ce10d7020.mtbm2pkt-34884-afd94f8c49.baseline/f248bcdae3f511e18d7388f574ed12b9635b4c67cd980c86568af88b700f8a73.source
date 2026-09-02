// packages/spine-schema/src/entities.ts — Spine Fabric canonical entities
// Product: Business Context and Continuity. Spine is governed contextual-memory substrate
// (Canonical Fortress DB write/read-protected -> tunnels to Operational DB for AI/agents).
// Loader/Normalizer extracts business context from connected sources (not raw dumps):
//   Flow D (One Auth gate) -> Flow A structured (HubSpot/Sales) / Flow B unstructured (Gmail/Notion/Slack)
//   / Flow C explicitly selected human-AI work -> spine -> projections -> Workbench.
// Humans are core actors; one Workbench without juggling. See domain-workbenches.ts for Workbench mapping.

import type { CanonicalObjectDefinition } from "./object-kind.js";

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
  | "Opportunity";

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
  | "opp_";

export interface CanonicalEntityDefinition extends CanonicalObjectDefinition {
  kind: "entity";
  prefix: EntityPrefix;
  description: string;
}

export const ROOT_CONCEPTS: Record<RootConcept, CanonicalEntityDefinition> = {
  Organization: {
    id: "organization",
    kind: "entity",
    hasDurableIdentity: true,
    hasLifecycle: true,
    sourceTypes: ["Organization", "Account", "Company"],
    version: 1,
    prefix: "org_",
    description: "Legal entity owning the tenant",
  },
  Workspace: {
    id: "workspace",
    kind: "entity",
    hasDurableIdentity: true,
    hasLifecycle: true,
    sourceTypes: ["Workspace"],
    version: 1,
    prefix: "wsp_",
    description: "Bounded context inside Organization",
  },
  Person: {
    id: "person",
    kind: "entity",
    hasDurableIdentity: true,
    hasLifecycle: true,
    sourceTypes: ["Person", "Contact"],
    version: 1,
    prefix: "usr_",
    description: "First-class human",
  },
  Team: {
    id: "team",
    kind: "entity",
    hasDurableIdentity: true,
    hasLifecycle: true,
    sourceTypes: ["Team"],
    version: 1,
    prefix: "team_",
    description: "Durable grouping of Persons",
  },
  Process: {
    id: "process",
    kind: "entity",
    hasDurableIdentity: true,
    hasLifecycle: true,
    sourceTypes: ["Process"],
    version: 1,
    prefix: "proc_",
    description: "Repeatable set of capabilities",
  },
  Project: {
    id: "project",
    kind: "entity",
    hasDurableIdentity: true,
    hasLifecycle: true,
    sourceTypes: ["Project"],
    version: 1,
    prefix: "prj_",
    description: "Temporary initiative with timeline",
  },
  Objective: {
    id: "objective",
    kind: "entity",
    hasDurableIdentity: true,
    hasLifecycle: true,
    sourceTypes: ["Objective"],
    version: 1,
    prefix: "obj_",
    description: "Measurable goal",
  },
  Outcome: {
    id: "outcome",
    kind: "entity",
    hasDurableIdentity: true,
    hasLifecycle: true,
    sourceTypes: ["Outcome"],
    version: 1,
    prefix: "out_",
    description: "Evidence-verified result",
  },
  Asset: {
    id: "asset",
    kind: "entity",
    hasDurableIdentity: true,
    hasLifecycle: true,
    sourceTypes: ["Asset"],
    version: 1,
    prefix: "ast_",
    description: "Durable resource",
  },
  Opportunity: {
    id: "opportunity",
    kind: "entity",
    hasDurableIdentity: true,
    hasLifecycle: true,
    sourceTypes: ["Opportunity", "Deal"],
    version: 1,
    prefix: "opp_",
    description: "Commercial opportunity with a durable lifecycle",
  },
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
