/**
 * Maps Domain Work surfaces to permitted catalog agents and capability ids.
 */

import { getAgentsForDomain } from "@/lib/agents/agent-registry";
import { resolveAgentRuntimeBinding } from "@/lib/agents/agent-runtime-inventory";

/** Work domain id → domain-twin catalog id (when not matched by `domain` field). */
const WORK_DOMAIN_ALIASES: Record<string, string> = {
  bizops: "operations",
  businessops: "operations",
  "business-operations": "operations",
  salesops: "sales",
  revops: "revops",
  "product-engineering": "engineering",
  "it-admin": "ops",
  service: "support",
  "account-success": "account-success",
  cs: "cs",
  "customer-success": "cs",
  humanresources: "operations",
  legal: "operations",
  procurement: "operations",
  personal: "founder",
  founderops: "founder",
  marketing: "marketing",
  finance: "finance",
};

export interface DomainWorkAgentBinding {
  domainId: string;
  viewId: string;
  primaryTwinCatalogId: string | null;
  permittedCatalogIds: string[];
  suggestedCapabilityIds: string[];
  workContextKeys: string[];
}

export function normalizeWorkDomainId(domainId: string): string {
  const key = domainId.toLowerCase().trim();
  return WORK_DOMAIN_ALIASES[key] ?? key;
}

export function resolveDomainWorkAgentBinding(
  domainId: string,
  viewId: string
): DomainWorkAgentBinding {
  const normalized = normalizeWorkDomainId(domainId);
  const fleet = getAgentsForDomain(normalized);
  const primaryTwinCatalogId = fleet.primaryDomainTwin?.id ?? null;

  const permittedCatalogIds = [
    ...(primaryTwinCatalogId ? [primaryTwinCatalogId] : []),
    "spine-twin",
    ...fleet.systemAgents.map((a) => a.id),
    ...fleet.specializedSubagents.map((a) => a.id),
  ].filter((id, index, all) => all.indexOf(id) === index);

  const primaryCaps =
    fleet.primaryDomainTwin?.capabilities.map((c) => c.id) ??
    fleet.systemAgents.find((a) => a.id === "spine-twin")?.capabilities.map((c) => c.id) ??
    [];

  return {
    domainId,
    viewId,
    primaryTwinCatalogId,
    permittedCatalogIds,
    suggestedCapabilityIds: primaryCaps.slice(0, 4),
    workContextKeys: [
      "entityId",
      "entityType",
      "goalVersion",
      "kpiScope",
      "evidenceRefs",
      "workId",
      `view:${domainId}/${viewId}`,
    ],
  };
}

export function isAgentPermittedForWorkSurface(
  domainId: string,
  viewId: string,
  agentCatalogId: string
): boolean {
  const binding = resolveDomainWorkAgentBinding(domainId, viewId);
  if (!binding.permittedCatalogIds.includes(agentCatalogId)) return false;
  const runtime = resolveAgentRuntimeBinding(agentCatalogId);
  return runtime.userSelectableInWork;
}
