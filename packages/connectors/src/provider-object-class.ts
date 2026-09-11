/**
 * Provider Object Class classifier (G-18)
 *
 * Derives a mapping-plane `ProviderObjectClass` for a given
 * (connector id, provider object name) pair, grounded in the existing
 * connector catalog (`ConnectorCatalogEntry.domain` and
 * `.supportedEntities`) rather than inventing new catalog data.
 *
 * The mapping plane (packages/spine-schema/src/mapping.ts) rejects provider
 * objects whose class is not registered, so the pipeline's canonical write
 * path must supply a REAL class per connector object instead of the previous
 * hardcoded `"BUSINESS_ENTITY"` default.
 *
 * This module intentionally declares its own `ProviderObjectClass` string
 * union (identical to the spine-schema contract) so `@integratewise/connectors`
 * does not take a runtime dependency on `@integratewise/spine-schema`. The two
 * unions are kept in lock-step; see the compile-time assertion in
 * `provider-object-class.test.ts`.
 */

import { getConnectorById } from "./registry";

/**
 * Classification of a provider object. Mirrors
 * `@integratewise/spine-schema` `ProviderObjectClass` exactly. Kept local so
 * connectors stays free of a spine-schema dependency (avoids a new edge in the
 * package graph).
 */
export type ProviderObjectClass =
  | "IDENTITY"
  | "BUSINESS_ENTITY"
  | "ACTIVITY"
  | "COMMUNICATION"
  | "DOCUMENT"
  | "TRANSACTION"
  | "FINANCIAL"
  | "WORK_ITEM"
  | "PRODUCT"
  | "ENGINEERING"
  | "ANALYTICS"
  | "PLATFORM";

/** The class used when neither the object name nor the connector domain is recognised. */
export const DEFAULT_PROVIDER_OBJECT_CLASS: ProviderObjectClass = "BUSINESS_ENTITY";

/**
 * Object-name → class overrides. These are provider object names (lower-cased)
 * that map to a specific class regardless of the owning connector's domain.
 * Grounded in the canonical object vocabulary (Canon 6.1 §C) and the object
 * names connectors already surface via `supportedEntities`.
 */
const OBJECT_NAME_CLASS: Record<string, ProviderObjectClass> = {
  // Identity / people
  contact: "IDENTITY",
  contacts: "IDENTITY",
  person: "IDENTITY",
  people: "IDENTITY",
  user: "IDENTITY",
  users: "IDENTITY",
  lead: "IDENTITY",
  leads: "IDENTITY",
  member: "IDENTITY",

  // Business entities / organizations
  account: "BUSINESS_ENTITY",
  accounts: "BUSINESS_ENTITY",
  organization: "BUSINESS_ENTITY",
  organisation: "BUSINESS_ENTITY",
  company: "BUSINESS_ENTITY",
  companies: "BUSINESS_ENTITY",
  customer: "BUSINESS_ENTITY",
  customers: "BUSINESS_ENTITY",

  // Financial / transactions
  invoice: "FINANCIAL",
  invoices: "FINANCIAL",
  payment: "FINANCIAL",
  payments: "FINANCIAL",
  charge: "FINANCIAL",
  transaction: "TRANSACTION",
  transactions: "TRANSACTION",
  subscription: "TRANSACTION",
  subscriptions: "TRANSACTION",
  order: "TRANSACTION",
  orders: "TRANSACTION",
  opportunity: "TRANSACTION",
  opportunities: "TRANSACTION",
  deal: "TRANSACTION",
  deals: "TRANSACTION",

  // Products
  product: "PRODUCT",
  products: "PRODUCT",
  price: "PRODUCT",
  plan: "PRODUCT",

  // Work items
  ticket: "WORK_ITEM",
  tickets: "WORK_ITEM",
  task: "WORK_ITEM",
  tasks: "WORK_ITEM",
  issue: "WORK_ITEM",
  issues: "WORK_ITEM",
  case: "WORK_ITEM",

  // Engineering
  repository: "ENGINEERING",
  repositories: "ENGINEERING",
  repo: "ENGINEERING",
  pull_request: "ENGINEERING",
  merge_request: "ENGINEERING",
  commit: "ENGINEERING",
  deployment: "ENGINEERING",

  // Communication
  message: "COMMUNICATION",
  messages: "COMMUNICATION",
  email: "COMMUNICATION",
  emails: "COMMUNICATION",
  conversation: "COMMUNICATION",
  channel: "COMMUNICATION",
  meeting: "COMMUNICATION",
  call: "COMMUNICATION",
  event: "ACTIVITY",
  activity: "ACTIVITY",

  // Documents
  document: "DOCUMENT",
  documents: "DOCUMENT",
  file: "DOCUMENT",
  files: "DOCUMENT",
  page: "DOCUMENT",
  note: "DOCUMENT",

  // Analytics
  report: "ANALYTICS",
  metric: "ANALYTICS",
  dashboard: "ANALYTICS",
};

/**
 * Connector domain → class fallback. Applied when the object name is not a
 * recognised canonical object. Uses the `domain` values already present in the
 * connector catalog (`crm`, `support`, `communication`, `marketing`, `finance`,
 * `analytics`, `engineering`, `productivity`, `commerce`, `cognition`, ...).
 */
const DOMAIN_CLASS: Record<string, ProviderObjectClass> = {
  crm: "BUSINESS_ENTITY",
  support: "WORK_ITEM",
  communication: "COMMUNICATION",
  marketing: "ACTIVITY",
  finance: "FINANCIAL",
  analytics: "ANALYTICS",
  engineering: "ENGINEERING",
  productivity: "DOCUMENT",
  commerce: "TRANSACTION",
  cognition: "PLATFORM",
};

function normalize(value: string | undefined | null): string {
  return (value ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_");
}

/**
 * Derives the mapping-plane provider object class for a connector object.
 *
 * Resolution order:
 *   1. Explicit object-name mapping (e.g. `account` → BUSINESS_ENTITY,
 *      `ticket` → WORK_ITEM), matched case-insensitively.
 *   2. Connector domain fallback (e.g. any object from a `finance` connector →
 *      FINANCIAL) using the catalog entry resolved from `connectorId`.
 *   3. `DEFAULT_PROVIDER_OBJECT_CLASS` ("BUSINESS_ENTITY") when nothing matches,
 *      preserving backward-compatible behaviour for unknown connectors/objects.
 *
 * @param connectorId The catalog connector id (e.g. "salesforce", "stripe").
 * @param objectName  The provider object / entity name (e.g. "account", "invoice").
 */
export function classifyProviderObjectClass(
  connectorId: string | undefined | null,
  objectName: string | undefined | null,
): ProviderObjectClass {
  const object = normalize(objectName);

  // 1. Direct canonical object-name match (most specific).
  if (object && OBJECT_NAME_CLASS[object]) {
    return OBJECT_NAME_CLASS[object];
  }

  // 2. Connector domain fallback, grounded in the catalog entry.
  const entry = connectorId ? getConnectorById(connectorId) : undefined;
  if (entry) {
    // Prefer a supportedEntities match if the connector declares the object.
    const supported = entry.supportedEntities?.map((e) => normalize(e)) ?? [];
    if (object && supported.includes(object) && OBJECT_NAME_CLASS[object]) {
      return OBJECT_NAME_CLASS[object];
    }
    const domain = normalize(entry.domain);
    if (DOMAIN_CLASS[domain]) {
      return DOMAIN_CLASS[domain];
    }
  }

  // 3. Backward-compatible default.
  return DEFAULT_PROVIDER_OBJECT_CLASS;
}
