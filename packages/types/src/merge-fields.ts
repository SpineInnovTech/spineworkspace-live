/**
 * Merge Fields — the canonical-field layer that sits BETWEEN connectors and the Spine.
 *
 * Problem this solves:
 *   Every connector maps the same real-world concept to a DIFFERENT key:
 *     HubSpot deal amount  -> data.amount_usd
 *     Salesforce Amount    -> data.estimated_value_usd
 *     Stripe amount_due    -> data.amount_cents
 *     Razorpay order.amount-> data.order_amount
 *   Downstream (linking, signals, AI insights) cannot reason across these.
 *
 * A MERGE FIELD is the canonical destination key (e.g. `amount`) that ALL of those
 * source fields collapse into, tagged with a semantic ROLE so signal/insight engines
 * can operate generically (a `monetary` that fails, a `score` that spikes, a
 * `recency` that goes stale) regardless of which connector produced it.
 *
 * Connection-time contract (what the user asked for):
 *   "while connecting, if the number of fields grew, then HYDRATE and ADJUST"
 *     - GROW    : new fields observed that the resolved schema didn't know about
 *     - HYDRATE : re-map the batch through merge fields so canonical keys are populated
 *     - ADJUST  : write the grown fields into the registry + invalidate the schema cache
 *                 so the next resolve picks them up
 */

import {
  type ResolvedAdaptiveSchema,
  ADAPTIVE_SCHEMA_PRESERVED_FIELDS,
  clearResolvedAdaptiveSchemaCache,
} from "./adaptive-schema.js";
import {
  observeAdaptiveSchemaFields,
  type SchemaUpdaterEnv,
} from "./schema-updater.js";

/**
 * Semantic role of a field. Signal/insight engines key off the ROLE, not the name,
 * so a new connector field automatically participates in detection once its role
 * is known.
 */
export type FieldRole =
  | "identity" // domain, email, phone — drives cross-source LINKING / entity merge
  | "monetary" // amount, mrr, arr, contract_value
  | "score" // lead_score, health_score, probability, fit_score
  | "stage" // pipeline_stage, deal_stage
  | "status" // open/closed/won/lost, payment status
  | "recency" // last_contacted, last_activity_date
  | "temporal" // close_date, renewal_date, due_date
  | "count" // num_employees, ticket_count, seats
  | "category" // industry, segment, tier
  | "text"; // name, title, notes, subject

export interface MergeFieldDefinition {
  /** Canonical destination key written onto the Spine record. */
  canonical: string;
  /** Spine entity type this merge field belongs to. */
  entityType: string;
  /** Semantic role — what the signal/insight layer reasons about. */
  role: FieldRole;
  /**
   * Source field paths that collapse into `canonical`.
   * Entry forms (first match wins, in array order):
   *   "freshsales.deal_value"  — source-qualified (source_system.field)
   *   "amount_usd"             — any source with this raw key
   */
  sources: string[];
  /** Optional unit/shape normalization applied to the matched source value. */
  normalize?: (value: unknown, matchedKey: string) => unknown;
  description?: string;
}

// ── Built-in normalizers ───────────────────────────────────────────────────────

const centsToMajor = (value: unknown): unknown => {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n / 100 : value;
};

const toNumber = (value: unknown): unknown => {
  if (value === null || value === undefined || value === "") return value;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : value;
};

const toIsoDate = (value: unknown): unknown => {
  if (value === null || value === undefined || value === "") return value;
  // Stripe/Razorpay send unix seconds; CRMs send ISO strings.
  if (typeof value === "number") {
    const ms = value < 1e12 ? value * 1000 : value;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? value : d.toISOString();
  }
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? value : d.toISOString();
};

const lowerTrim = (value: unknown): unknown =>
  typeof value === "string" ? value.trim().toLowerCase() : value;

/**
 * Seed registry of merge fields, keyed by entity type.
 * This is additive — connectors/tenants grow it at runtime; nothing here is exhaustive.
 */
export const MERGE_FIELD_REGISTRY: MergeFieldDefinition[] = [
  // ── opportunity / deal ────────────────────────────────────────────────────
  {
    canonical: "amount",
    entityType: "opportunity",
    role: "monetary",
    sources: [
      "stripe.amount_cents",
      "amount_cents",
      "salesforce.estimated_value_usd",
      "estimated_value_usd",
      "hubspot.amount_usd",
      "amount_usd",
      "freshsales.deal_value",
      "deal_value",
      "razorpay.order_amount",
      "order_amount",
      "amount",
    ],
    normalize: (v, key) => (/cents/i.test(key) ? centsToMajor(v) : toNumber(v)),
    description: "Deal/opportunity monetary value, normalized to major currency units.",
  },
  {
    canonical: "stage",
    entityType: "opportunity",
    role: "stage",
    sources: ["pipeline_stage", "dealstage", "stage", "deal_stage", "StageName"],
    description: "Pipeline stage the opportunity sits in.",
  },
  {
    canonical: "probability",
    entityType: "opportunity",
    role: "score",
    sources: ["probability", "win_probability", "forecast_probability"],
    normalize: toNumber,
  },
  {
    canonical: "close_date",
    entityType: "opportunity",
    role: "temporal",
    sources: ["expected_close_date", "close_date", "closedate", "CloseDate"],
    normalize: toIsoDate,
  },

  // ── account ─────────────────────────────────────────────────────────────────
  {
    canonical: "domain",
    entityType: "account",
    role: "identity",
    sources: ["domain", "website", "company_domain", "Website"],
    normalize: (v) => {
      if (typeof v !== "string") return v;
      return v
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, "")
        .replace(/^www\./, "")
        .replace(/\/.*$/, "");
    },
    description: "Normalized company domain — primary key for cross-source account merge.",
  },
  {
    canonical: "employee_count",
    entityType: "account",
    role: "count",
    sources: ["num_employees", "numberofemployees", "NumberOfEmployees", "employee_count"],
    normalize: toNumber,
  },
  {
    canonical: "industry",
    entityType: "account",
    role: "category",
    sources: ["industry", "industry_vertical", "Industry"],
    normalize: lowerTrim,
  },
  {
    canonical: "mrr",
    entityType: "account",
    role: "monetary",
    sources: ["mrr", "monthly_recurring_revenue"],
    normalize: toNumber,
  },

  // ── contact ───────────────────────────────────────────────────────────────
  {
    canonical: "email",
    entityType: "contact",
    role: "identity",
    sources: ["email", "Email", "primary_email", "work_email"],
    normalize: lowerTrim,
    description: "Normalized email — primary key for cross-source contact merge.",
  },
  {
    canonical: "phone",
    entityType: "contact",
    role: "identity",
    sources: ["phone", "Phone", "mobile", "phone_number"],
    normalize: (v) => (typeof v === "string" ? v.replace(/[^\d+]/g, "") : v),
  },
  {
    canonical: "last_contacted",
    entityType: "contact",
    role: "recency",
    sources: ["last_contacted_time", "last_contacted_at", "last_activity_date", "lastactivitydate"],
    normalize: toIsoDate,
  },

  // ── lead ──────────────────────────────────────────────────────────────────
  {
    canonical: "lead_score",
    entityType: "lead",
    role: "score",
    sources: ["lead_score", "score", "fit_score", "hubspotscore"],
    normalize: toNumber,
  },
  {
    canonical: "lead_status",
    entityType: "lead",
    role: "status",
    sources: ["status", "lead_status", "lifecycle_stage", "lifecyclestage"],
    normalize: lowerTrim,
  },

  // ── invoice / payment ────────────────────────────────────────────────────
  {
    canonical: "amount",
    entityType: "invoice",
    role: "monetary",
    sources: ["amount_cents", "amount_due", "amount", "order_amount"],
    normalize: (v, key) => (/cents/i.test(key) ? centsToMajor(v) : toNumber(v)),
  },
  {
    canonical: "payment_status",
    entityType: "invoice",
    role: "status",
    sources: ["status", "payment_status", "paid"],
    normalize: lowerTrim,
  },
  {
    canonical: "due_date",
    entityType: "invoice",
    role: "temporal",
    sources: ["due_date", "due", "duedate"],
    normalize: toIsoDate,
  },
];

// ── Lookup helpers ───────────────────────────────────────────────────────────

function buildIndex(
  registry: MergeFieldDefinition[]
): Map<string, MergeFieldDefinition[]> {
  const byEntity = new Map<string, MergeFieldDefinition[]>();
  for (const def of registry) {
    const list = byEntity.get(def.entityType) || [];
    list.push(def);
    byEntity.set(def.entityType, list);
  }
  return byEntity;
}

const PRESERVED = new Set<string>(ADAPTIVE_SCHEMA_PRESERVED_FIELDS);

/**
 * Apply merge fields to a single record's `data` payload.
 *
 * For each merge field defined on `entityType`, the first matching source field
 * (in declared order, source-qualified entries checked against `sourceSystem`)
 * is normalized and written to the canonical key. Original raw keys are preserved
 * so nothing is lost; the canonical key is added alongside.
 */
export function applyMergeFields(
  entityType: string,
  sourceSystem: string,
  data: Record<string, unknown>,
  registry: MergeFieldDefinition[] = MERGE_FIELD_REGISTRY
): { data: Record<string, unknown>; appliedMap: Record<string, string> } {
  const defs = buildIndex(registry).get(entityType);
  if (!defs || defs.length === 0) return { data, appliedMap: {} };

  const out: Record<string, unknown> = { ...data };
  const appliedMap: Record<string, string> = {};
  const src = sourceSystem.trim().toLowerCase();

  for (const def of defs) {
    for (const sourceEntry of def.sources) {
      let rawKey = sourceEntry;
      if (sourceEntry.includes(".")) {
        const [qualifier, field] = sourceEntry.split(".");
        if (qualifier.trim().toLowerCase() !== src) continue;
        rawKey = field;
      }
      if (rawKey in data && data[rawKey] !== undefined && data[rawKey] !== null) {
        const raw = data[rawKey];
        out[def.canonical] = def.normalize ? def.normalize(raw, rawKey) : raw;
        appliedMap[rawKey] = def.canonical;
        break;
      }
    }
  }

  return { data: out, appliedMap };
}

/**
 * The role a field plays, resolved from the merge registry (used by signal engines).
 * Returns null when the field has no known role yet.
 */
export function getFieldRole(
  entityType: string,
  canonicalKey: string,
  registry: MergeFieldDefinition[] = MERGE_FIELD_REGISTRY
): FieldRole | null {
  const defs = buildIndex(registry).get(entityType);
  return defs?.find((d) => d.canonical === canonicalKey)?.role ?? null;
}

// ── Growth detection ─────────────────────────────────────────────────────────

export interface FieldGrowthReport {
  grew: boolean;
  /** Canonical merge fields newly introduced (not in resolved schema). */
  newCanonicalFields: string[];
  /** Raw connector fields newly observed (not in resolved schema). */
  newRawFields: string[];
}

/**
 * Compare the fields present across a hydrated batch against what the resolved
 * schema already knows for this entity type.
 */
export function detectFieldGrowth(params: {
  entityType: string;
  resolvedSchema?: ResolvedAdaptiveSchema | null;
  observedFields: string[];
  registry?: MergeFieldDefinition[];
}): FieldGrowthReport {
  const { entityType, resolvedSchema, observedFields } = params;
  const registry = params.registry ?? MERGE_FIELD_REGISTRY;

  const known = new Set<string>([
    ...(resolvedSchema?.fieldsByEntity?.[entityType] ?? []),
    ...ADAPTIVE_SCHEMA_PRESERVED_FIELDS,
  ]);

  const canonicalKeys = new Set(
    (buildIndex(registry).get(entityType) || []).map((d) => d.canonical)
  );

  const newCanonicalFields: string[] = [];
  const newRawFields: string[] = [];

  for (const field of new Set(observedFields)) {
    if (!field || field.startsWith("_") || PRESERVED.has(field) || known.has(field)) continue;
    if (canonicalKeys.has(field)) newCanonicalFields.push(field);
    else newRawFields.push(field);
  }

  return {
    grew: newCanonicalFields.length > 0 || newRawFields.length > 0,
    newCanonicalFields: newCanonicalFields.sort(),
    newRawFields: newRawFields.sort(),
  };
}

// ── Grow → Hydrate → Adjust (the connection-time entry point) ─────────────────

export interface GrowHydrateAdjustParams extends SchemaUpdaterEnv {
  tenantId: string;
  entityType: string;
  sourceSystem: string;
  /** Batch of record `data` payloads coming off a connector sync. */
  records: Record<string, unknown>[];
  /** Current resolved schema, used to decide what counts as "grew". */
  resolvedSchema?: ResolvedAdaptiveSchema | null;
  registry?: MergeFieldDefinition[];
}

export interface GrowHydrateAdjustResult extends FieldGrowthReport {
  /** Records re-mapped through merge fields (canonical keys populated). */
  hydratedRecords: Record<string, unknown>[];
  /** Count of records that had at least one merge field applied. */
  hydratedRecordCount: number;
  /** Whether the schema cache was invalidated so the next resolve grows. */
  adjusted: boolean;
}

/**
 * Connection-time loop:
 *   1. HYDRATE  — push every record through merge fields (canonical keys filled).
 *   2. DETECT   — did the field set grow beyond the resolved schema?
 *   3. ADJUST   — if it grew: observe the new fields into the registry and clear
 *                 the schema cache so the next resolve includes them.
 *
 * This is intentionally idempotent and side-effect-light: when nothing grew it
 * still returns the hydrated records but performs no writes or cache busting.
 */
export async function growHydrateAdjust(
  params: GrowHydrateAdjustParams
): Promise<GrowHydrateAdjustResult> {
  const {
    tenantId,
    entityType,
    sourceSystem,
    records,
    resolvedSchema,
    supabaseUrl,
    serviceRoleKey,
  } = params;
  const registry = params.registry ?? MERGE_FIELD_REGISTRY;

  // 1. HYDRATE every record through the merge layer.
  const hydratedRecords: Record<string, unknown>[] = [];
  const observedFields = new Set<string>();
  const consumedRawKeys = new Set<string>();
  let hydratedRecordCount = 0;

  for (const record of records) {
    const { data, appliedMap } = applyMergeFields(entityType, sourceSystem, record, registry);
    hydratedRecords.push(data);
    if (Object.keys(appliedMap).length > 0) hydratedRecordCount += 1;
    for (const key of Object.keys(data)) observedFields.add(key);
    // Raw keys absorbed into a canonical merge field are no longer "new" — their
    // information now lives in the canonical field, so they must not trigger growth.
    for (const rawKey of Object.keys(appliedMap)) consumedRawKeys.add(rawKey);
  }

  // 2. DETECT growth against the resolved schema, ignoring absorbed raw keys.
  const growth = detectFieldGrowth({
    entityType,
    resolvedSchema,
    observedFields: Array.from(observedFields).filter((f) => !consumedRawKeys.has(f)),
    registry,
  });

  // 3. ADJUST only when something actually grew.
  let adjusted = false;
  if (growth.grew) {
    const grownFields = [...growth.newCanonicalFields, ...growth.newRawFields];

    // Observe a representative sample so the registry records data types/samples.
    const sample =
      hydratedRecords.find((r) => grownFields.some((f) => r[f] !== undefined)) ??
      hydratedRecords[0] ??
      {};
    const observationData: Record<string, unknown> = {};
    for (const f of grownFields) observationData[f] = sample[f];

    if (Object.keys(observationData).length > 0) {
      await observeAdaptiveSchemaFields({
        tenantId,
        entityType,
        sourceSystem,
        data: observationData,
        supabaseUrl,
        serviceRoleKey,
      });
    }

    // Bust the cache so the next resolveTenantAdaptiveSchema() picks up grown fields.
    clearResolvedAdaptiveSchemaCache(tenantId);
    adjusted = true;
  }

  return {
    ...growth,
    hydratedRecords,
    hydratedRecordCount,
    adjusted,
  };
}
