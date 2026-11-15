import { bearerFromRequestHeaders } from "@/lib/session";
import type { GatewayFetcher } from "@/lib/server/gateway-transport";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";

export type BusinessContextEnvelope = {
  id?: string;
  name?: string;
  status?: string;
  data?: Record<string, unknown>;
  updated_at?: unknown;
};

export type BusinessContextPayload = {
  businessContext: {
    goals: BusinessContextEnvelope[];
    kpis: BusinessContextEnvelope[];
    signals: BusinessContextEnvelope[];
    work: BusinessContextEnvelope[];
    evidence: BusinessContextEnvelope[];
  };
  counts: {
    goals: number;
    kpis: number;
    signals: number;
    work: number;
    evidence: number;
  };
  source: "spine" | "empty";
  degraded: boolean;
  domain: string | null;
  read_planes: {
    kpis: string;
    signals: string;
    work: string;
    goals: string;
    evidence: string;
  };
  note: string;
};

export type FetchBusinessContextInput = {
  authorization?: string | null;
  /** Canonical KPIDomain label (e.g. Sales) or lowercase slug accepted. */
  domain?: string;
  mine?: boolean;
  /** When unset, uses GATEWAY service binding on Workers else public/loopback fetch. */
  gatewayFetcher?: GatewayFetcher;
};

export type FetchBusinessContextResult =
  | { status: "ok"; body: BusinessContextPayload }
  | { status: "denied"; httpStatus: 401 | 403 }
  | { status: "bad_domain"; domain: string }
  | { status: "error" };

function gatewayOrigin(): string {
  return (
    configuredGatewayOrigin() ??
    (process.env.IW_GATEWAY_URL ||
      process.env.GATEWAY_URL ||
      process.env.NEXT_PUBLIC_IW_API_URL ||
      "http://localhost:8786")
  );
}

async function callSpineTool(
  toolName: string,
  args: Record<string, unknown>,
  sessionToken?: string,
  gatewayFetch: GatewayFetcher = fetch
): Promise<unknown> {
  const origin = gatewayOrigin();
  try {
    const res = await gatewayFetch(`${origin}/api/v1/mcp/tools/call`, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}),
      },
      body: JSON.stringify({ name: toolName, arguments: args }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

interface CanonicalReadResult {
  rows: Record<string, unknown>[];
  ok: boolean;
  status?: number;
}

async function callSpineRead(
  path: string,
  authorization?: string | null,
  gatewayFetch: GatewayFetcher = fetch
): Promise<CanonicalReadResult> {
  const origin = gatewayOrigin();
  try {
    const res = await gatewayFetch(`${origin}${path}`, {
      method: "GET",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(authorization ? { Authorization: authorization } : {}),
      },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { rows: [], ok: false, status: res.status };
    const body = (await res.json()) as { data?: unknown };
    return { rows: Array.isArray(body.data) ? (body.data as Record<string, unknown>[]) : [], ok: true };
  } catch {
    return { rows: [], ok: false };
  }
}

const CANONICAL_DOMAINS: Record<string, string> = {
  executive: "Executive",
  sales: "Sales",
  revops: "RevOps",
  customersuccess: "CustomerSuccess",
  support: "Support",
  marketing: "Marketing",
  finance: "Finance",
  operations: "Operations",
  product: "Product",
  engineering: "Engineering",
  people: "People",
  legal: "Legal",
  platform: "Platform",
};

const EDGE_DOMAIN_MARKERS: Record<string, string[]> = {
  Executive: ["executive", "founder", "strategy"],
  Sales: ["sales"],
  RevOps: ["revops", "rev-ops", "revenue-operations"],
  CustomerSuccess: ["cs", "customer-success", "customersuccess", "account-success", "success"],
  Support: ["support", "customer-support"],
  Marketing: ["marketing", "growth"],
  Finance: ["finance", "finops"],
  Operations: ["operations", "ops", "bizops", "businessops"],
  Product: ["product"],
  Engineering: ["engineering", "eng", "technology", "productengineering"],
  People: ["people", "hr", "human-resources"],
  Legal: ["legal"],
  Platform: ["platform", "admin", "administration", "it", "it-admin"],
};

function edgeRowInDomain(row: unknown, markers: Set<string>): boolean {
  if (!row || typeof row !== "object") return false;
  const data = (row as Record<string, unknown>).data;
  const bag = (data && typeof data === "object" ? data : row) as Record<string, unknown>;
  for (const key of ["domain", "department", "business_domain", "function", "team"]) {
    const v = bag[key];
    if (typeof v === "string" && markers.has(v.toLowerCase())) return true;
  }
  return false;
}

function str(v: unknown): string | undefined {
  if (typeof v === "string" && v) return v;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return undefined;
}

function humanize(key: string): string {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalizeKpi(row: Record<string, unknown>) {
  return {
    id: str(row.kpi_id) ?? str(row.id),
    name: str(row.metric_name) ?? str(row.metric_key) ?? "KPI",
    status: str(row.status),
    data: {
      metric_key: row.metric_key,
      domain: row.domain,
      value: row.value,
      current_value: row.value,
      normalized_value: row.normalized_value,
      unit: row.unit,
      currency: row.currency,
      target: row.target_value,
      target_value: row.target_value,
      target_type: row.target_type,
      previous_value: row.previous_value,
      trend: row.trend,
      direction: row.direction,
      status: row.status,
      period: row.period,
      entity_type: row.entity_type,
      entity_id: row.entity_id,
      dimension_set: row.dimension_set,
      last_calculated_at: row.last_calculated_at,
      freshness_at: row.freshness_at,
      source_system: row.source_system,
    },
    updated_at: row.updated_at,
  };
}

function normalizeSignal(row: Record<string, unknown>) {
  const meta = (row.metadata ?? {}) as Record<string, unknown>;
  const signalType = str(row.signal_type) ?? "signal";
  const delta = str(row.delta_percent);
  return {
    id: str(row.signal_id) ?? str(row.id),
    name: str(meta.title) ?? humanize(signalType),
    status: str(row.status),
    data: {
      signal_type: signalType,
      severity: row.severity,
      priority: row.priority,
      domain: row.domain,
      direction: row.direction,
      current_value: row.current_value,
      baseline_value: row.baseline_value,
      delta: row.delta,
      delta_percent: row.delta_percent,
      description:
        str(meta.explanation) ??
        str(meta.summary) ??
        str((row.impact as Record<string, unknown> | undefined)?.summary) ??
        (delta ? `${humanize(signalType)} — moved ${delta}% from baseline` : humanize(signalType)),
      impact: row.impact,
      entity_id: row.entity_id,
      entity_type: row.entity_type,
      evidence: row.evidence,
      recommended_work: row.recommended_work,
      source_kpi_id: row.source_kpi_id,
      resolution: row.resolution,
      resolved_at: row.resolved_at,
      first_seen_at: row.first_seen_at,
      last_seen_at: row.last_seen_at,
    },
    updated_at: row.last_seen_at ?? row.updated_at,
  };
}

function normalizeWork(row: Record<string, unknown>) {
  return {
    id: str(row.work_id) ?? str(row.id),
    name: str(row.title) ?? "Work",
    status: str(row.status),
    data: {
      work_type: row.work_type,
      objective: row.objective,
      status: row.status,
      priority: row.priority,
      due_at: row.due_at,
      due_date: row.due_at,
      owner_id: row.owner_id,
      owner: row.owner_id,
      description: row.objective,
      current_holder: row.current_holder,
      handoff_state: row.handoff_state,
      next_action: row.next_action,
      verification_state: row.verification_state,
      reconciliation_state: row.reconciliation_state,
      related_entity_ids: row.related_entity_ids,
      department: row.department,
    },
    updated_at: row.updated_at,
  };
}

function extractItems(result: unknown, key: string): unknown[] {
  if (!result || typeof result !== "object") return [];
  const r = result as Record<string, unknown>;
  const content = r.content;
  if (!Array.isArray(content)) return [];
  for (const block of content) {
    if (block && typeof block === "object" && "text" in block) {
      try {
        const parsed = JSON.parse((block as { text: string }).text);
        if (Array.isArray(parsed[key])) return parsed[key];
        if (Array.isArray(parsed.items)) return parsed.items;
      } catch {
        // malformed tool payload — skip block
      }
    }
  }
  return [];
}

export async function fetchBusinessContext(
  input: FetchBusinessContextInput
): Promise<FetchBusinessContextResult> {
  const gatewayFetch = input.gatewayFetcher ?? await resolveGatewayFetcher();
  const authorization = input.authorization ?? null;
  const rawDomain = input.domain?.trim() || undefined;
  const domain = rawDomain ? CANONICAL_DOMAINS[rawDomain.toLowerCase()] : undefined;
  if (rawDomain && !domain) {
    return { status: "bad_domain", domain: rawDomain };
  }

  const mine = input.mine === true;
  const canonicalParams = domain
    ? `?domain=${encodeURIComponent(domain)}&limit=50`
    : "?limit=50";
  const workParams = mine
    ? "?mine=true&limit=50"
    : domain
      ? `?department=${encodeURIComponent(domain)}&limit=50`
      : "?limit=50";

  const [kpisResult, signalsResult, workResult, goalsResult, evidenceResult] =
    await Promise.all([
      callSpineRead(`/api/v1/spine/kpis${canonicalParams}`, authorization, gatewayFetch),
      callSpineRead(`/api/v1/spine/signals${canonicalParams}`, authorization, gatewayFetch),
      callSpineRead(`/api/v1/spine/work${workParams}`, authorization, gatewayFetch),
      mine
        ? Promise.resolve(null)
        : callSpineTool(
            "get_goals",
            { limit: 10 },
            authorization?.replace(/^Bearer\s+/i, "") ?? undefined,
            gatewayFetch
          ),
      mine
        ? Promise.resolve(null)
        : callSpineTool(
            "get_evidence",
            { limit: 5 },
            authorization?.replace(/^Bearer\s+/i, "") ?? undefined,
            gatewayFetch
          ),
    ]);

  for (const r of [kpisResult, signalsResult, workResult]) {
    if (r.status === 401 || r.status === 403) {
      return { status: "denied", httpStatus: r.status as 401 | 403 };
    }
  }

  const rawGoals = extractItems(goalsResult, "goals");
  const rawEvidence = extractItems(evidenceResult, "evidence");
  const markers = domain ? new Set(EDGE_DOMAIN_MARKERS[domain] ?? []) : null;
  const goals = mine ? [] : markers ? rawGoals.filter((g) => edgeRowInDomain(g, markers)) : rawGoals;
  const evidence = mine
    ? []
    : markers
      ? rawEvidence.filter((e) => edgeRowInDomain(e, markers))
      : rawEvidence;

  const kpis = kpisResult.rows.map(normalizeKpi);
  const signals = signalsResult.rows.map(normalizeSignal);
  const work = workResult.rows.map(normalizeWork);
  const degraded = !kpisResult.ok || !signalsResult.ok || !workResult.ok;
  const total = goals.length + kpis.length + signals.length + work.length + evidence.length;

  return {
    status: "ok",
    body: {
      businessContext: { goals, kpis, signals, work, evidence },
      counts: {
        goals: goals.length,
        kpis: kpis.length,
        signals: signals.length,
        work: work.length,
        evidence: evidence.length,
      },
      source: total > 0 ? "spine" : "empty",
      degraded,
      domain: domain ?? null,
      read_planes: {
        kpis: "canonical",
        signals: "canonical",
        work: "canonical",
        goals: "edge",
        evidence: "edge",
      },
      note: degraded
        ? "Canonical read plane unavailable — honest empty state, no fallback substitution"
        : total > 0
          ? "Live data from canonical Spine"
          : "No Business Context reported — honest empty state",
    },
  };
}

export function authorizationFromRequestHeaders(headers: Headers): string | null {
  return bearerFromRequestHeaders(headers);
}
