/**
 * The thirteen domain Workbenches, resolved from the canonical registry.
 *
 * The app renders these definitions; it does not re-declare them. `DOMAIN_IDENTITIES` supplies the stable D01–D13
 * code and marketing slug, `@spineworkspace/workbenches` supplies views, entities, KPIs, signals, capabilities,
 * roles, twins and workflows. A domain that is missing from either side is a registry defect, and the test in
 * `registry.test.ts` fails rather than letting the Workbench render an empty domain.
 */
import { DOMAIN_IDENTITIES, type DomainAppId } from "@spineworkspace/workbench-config";
import {
  accountSuccessWorkbench,
  engineeringWorkbench,
  financeWorkbench,
  founderWorkbench,
  legalWorkbench,
  marketingWorkbench,
  operationsWorkbench,
  peopleWorkbench,
  platformAdministrationWorkbench,
  productWorkbench,
  revopsWorkbench,
  salesWorkbench,
  supportWorkbench,
  type DomainWorkbenchDefinition,
} from "@spineworkspace/workbenches";

export const DOMAIN_WORKBENCHES: Record<DomainAppId, DomainWorkbenchDefinition> = {
  executive: founderWorkbench,
  sales: salesWorkbench,
  "revenue-operations": revopsWorkbench,
  "customer-success": accountSuccessWorkbench,
  "customer-support": supportWorkbench,
  marketing: marketingWorkbench,
  finance: financeWorkbench,
  operations: operationsWorkbench,
  product: productWorkbench,
  engineering: engineeringWorkbench,
  people: peopleWorkbench,
  legal: legalWorkbench,
  "platform-administration": platformAdministrationWorkbench,
};

export const DOMAIN_IDS = Object.keys(DOMAIN_WORKBENCHES) as DomainAppId[];

export interface DomainSummary {
  id: DomainAppId;
  code: string;
  label: string;
  slug: string;
  description: string;
  internal: boolean;
  views: number;
  entities: number;
  kpis: number;
}

export function workbenchFor(domain: string | null | undefined): DomainWorkbenchDefinition | null {
  if (!domain || !Object.hasOwn(DOMAIN_WORKBENCHES, domain)) return null;
  return DOMAIN_WORKBENCHES[domain as DomainAppId];
}

export function summarise(domain: DomainAppId): DomainSummary {
  const definition = DOMAIN_WORKBENCHES[domain];
  const identity = DOMAIN_IDENTITIES[domain];
  return {
    id: domain,
    code: identity.code,
    label: definition.manifest.title,
    slug: identity.slug,
    description: definition.manifest.description,
    internal: definition.manifest.internal === true,
    views: definition.views.length,
    entities: definition.entities.length,
    kpis: definition.kpis.length,
  };
}

/** Every domain, in D01–D13 order. */
export function allDomains(): DomainSummary[] {
  return [...DOMAIN_IDS]
    .sort((a, b) => DOMAIN_IDENTITIES[a].code.localeCompare(DOMAIN_IDENTITIES[b].code))
    .map(summarise);
}
