/**
 * Role-to-Agent & Capability Resolver
 *
 * Implements the canonical mapping from user role (WorkRole) to authorized
 * domain agents and capabilities per Spine_Workspace_Sidebar_IA_v3_Updated.xlsx.
 *
 * Rule: A user is only exposed to core system agents plus domain specialists
 * matching their authorized role. Zero cross-department leakage.
 */

import type { AgentDefinition } from "./agent-registry";
import {
  ALL_SPINEWORKSPACE_AGENTS,
  CORE_SYSTEM_AGENTS,
  DOMAIN_SPECIALIZED_AGENTS,
} from "./agent-registry";

/** Role to domain mapping aligned with WORK_ROLE_OPTIONS and Role Matrix */
export const ROLE_TO_DOMAIN_MAP: Record<string, string[]> = {
  // Executive / Founder
  founder: ["founder", "founderops", "business-intelligence"],
  executive: ["founder", "founderops", "business-intelligence"],
  ceo: ["founder", "founderops"],

  // Sales
  "sales-rep": ["sales", "leads"],
  "sales-manager": ["sales", "leads", "salesops"],
  sales: ["sales", "leads", "salesops"],
  sdr: ["sales", "leads"],
  bdr: ["sales", "leads"],

  // Customer Success
  "cs-manager": ["cs", "account-success"],
  "account-success": ["cs", "account-success"],
  csm: ["cs", "account-success"],
  "technical-account-success": ["technical-account-success"],
  tam: ["technical-account-success"],

  // RevOps
  revops: ["revops", "salesops", "business-intelligence"],

  // Customer Support
  support: ["support"],

  // Marketing
  marketing: ["marketing", "campaigns"],
  content: ["content"],
  service: ["service"],

  // Finance
  finance: ["finance"],

  // Operations
  operations: ["operations", "bizops"],
  ops: ["ops"],
  bizops: ["bizops", "operations"],

  // Product & Engineering
  product: ["product"],
  engineering: ["engineering", "productengineering"],
  devops: ["engineering", "ops"],

  // HR & Legal
  hr: ["humanresources"],
  legal: ["legal"],
  personal: ["personal"],
};

/**
 * Resolves the authorized agent fleet for a given role.
 * Always includes core system agents, but strictly filters domain agents.
 */
export function resolveAgentsForRole(role?: string | null): AgentDefinition[] {
  if (!role) {
    // If no role specified, provide core system agents
    return CORE_SYSTEM_AGENTS;
  }

  const normalizedRole = role.toLowerCase().trim();
  const allowedDomains = ROLE_TO_DOMAIN_MAP[normalizedRole] ?? [normalizedRole];

  const roleDomainAgents = DOMAIN_SPECIALIZED_AGENTS.filter((agent) => {
    if (!agent.domain) return false;
    return allowedDomains.includes(agent.domain.toLowerCase());
  });

  // Return core agents + strictly authorized domain agents
  return [...CORE_SYSTEM_AGENTS, ...roleDomainAgents];
}

/**
 * Returns the primary domain twin for a given role.
 */
export function getPrimaryTwinForRole(role?: string | null): AgentDefinition | undefined {
  if (!role) return undefined;
  const agents = resolveAgentsForRole(role);
  return agents.find((agent) => agent.category === "domain-twin");
}
