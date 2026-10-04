/**
 * Business Context API — GET /api/spine/business-context?domain=<KPIDomain>
 *
 * Returns the authorized Business Context projection for the
 * authenticated user's workspace.
 *
 * Read planes (canonical authority order):
 *   - KPIs / Signals / Work  → canonical Neon tables via the Spine service
 *     (`/api/v1/spine/kpis|signals|work` — spine.kpi_records,
 *     spine.signal_records, spine.work_records). This is the plane the
 *     canonical writers (KPICanonicalWriter / WorkCanonicalWriter /
 *     signal chain) persist to. Rows are normalized into the
 *     {id, name, status, data, updated_at} envelope with canonical fields
 *     preserved inside `data` (direction, unit, severity, priority,
 *     due_at, department, …).
 *   - Goals / Evidence       → D1 edge entity store via Spine Tools
 *     (get_goals / get_evidence) — that is their authoritative plane.
 *
 * Optional `domain` scopes KPI and Signal reads server-side (canonical
 * domain column) and Work reads through context_contract.department.
 *
 * If a canonical read fails, the response carries `degraded: true` and
 * the affected array stays empty — the wrong read plane is never
 * silently substituted. Absent data renders honest empty states.
 */

import { NextResponse } from "next/server";

import { bearerFromRequestHeaders } from "@/lib/session";

export const runtime = "nodejs";
/** Credential-scoped reads must never hit the Data Cache (403 would become 200). */
export const dynamic = "force-dynamic";

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "http://localhost:8786"
  );
}

async function callSpineTool(
  toolName: string,
  args: Record<string, unknown>,
  sessionToken?: string
): Promise<unknown> {
  const origin = gatewayOrigin();
  try {
    const res = await fetch(`${origin}/api/v1/mcp/tools/call`, {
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
  /** spine response status when non-ok — 400 unknown domain, 403 unauthorized */
  status?: number;
}

/** Canonical Neon read through the gateway → spine service boundary. */
async function callSpineRead(
  path: string,
  authorization?: string | null
): Promise<CanonicalReadResult> {
  const origin = gatewayOrigin();
  try {
    const res = await fetch(`${origin}${path}`, {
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

/**
 * Canonical KPI domains — the only valid `domain` projection values.
 * Unknown slugs fail closed here AND server-side in the Spine route, so
 * an unrecognized projection can never widen to the tenant-wide view.
 */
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

/**
 * Canonical domain → lowercase vocabulary markers edge records may carry
 * (data.domain / data.department / data.business_domain). Mirrors the
 * spine-side domain↔department normalization — kept local because edge
 * records are free-form JSONB with no canonical FK.
 */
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

/**
 * Edge goal/evidence rows are tenant-scoped only — the tools have no
 * domain parameter. For a scoped projection, keep only rows whose data
 * carries a domain marker matching the requested canonical domain; a
 * row that cannot be proven in-domain is dropped rather than leaked
 * into the scoped projection (fail closed).
 */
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

/* ── Canonical row → envelope normalization ───────────────────────── */

function str(v: unknown): string | undefined {
  if (typeof v === "string" && v) return v;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return undefined;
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
      current_value: row.value, // legacy consumer alias
      normalized_value: row.normalized_value,
      unit: row.unit,
      currency: row.currency,
      target: row.target_value, // legacy consumer alias
      target_value: row.target_value,
      target_type: row.target_type,
      previous_value: row.previous_value,
      trend: row.trend,
      direction: row.direction, // higher_is_better | lower_is_better | target_range
      status: row.status, // on_track | at_risk | breached | achieved | unknown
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

function humanize(key: string): string {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalizeSignal(row: Record<string, unknown>) {
  const meta = (row.metadata ?? {}) as Record<string, unknown>;
  const signalType = str(row.signal_type) ?? "signal";
  const delta = str(row.delta_percent);
  return {
    id: str(row.signal_id) ?? str(row.id),
    name: str(meta.title) ?? humanize(signalType),
    status: str(row.status), // active | acknowledged | investigating | work_created
    data: {
      signal_type: signalType,
      severity: row.severity, // critical | high | medium | low | info (canonical, top-level)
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
    status: str(row.status), // draft|ready|in_progress|waiting_approval|waiting_input|blocked
    data: {
      work_type: row.work_type,
      objective: row.objective,
      status: row.status,
      priority: row.priority, // urgent | high | medium | low
      due_at: row.due_at,
      due_date: row.due_at, // legacy consumer alias
      owner_id: row.owner_id,
      owner: row.owner_id, // legacy consumer alias
      description: row.objective, // legacy consumer alias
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

export async function GET(request: Request) {
  const authorization = bearerFromRequestHeaders(request.headers);
  const rawDomain = new URL(request.url).searchParams.get("domain")?.trim() || undefined;
  // Unknown projection domains fail closed — they never widen to the
  // tenant-wide projection. Canonical domains are normalized to their
  // exact casing for the Spine read.
  const domain = rawDomain ? CANONICAL_DOMAINS[rawDomain.toLowerCase()] : undefined;
  if (rawDomain && !domain) {
    return NextResponse.json(
      { error: "unknown_projection_domain", domain: rawDomain },
      { status: 400 }
    );
  }

  const mine = new URL(request.url).searchParams.get("mine") === "true";
  const canonicalParams = domain
    ? `?domain=${encodeURIComponent(domain)}&limit=50`
    : "?limit=50";
  const workParams = mine
    ? "?mine=true&limit=50"
    : domain
      ? `?department=${encodeURIComponent(domain)}&limit=50`
      : "?limit=50";

  // Canonical Neon reads (kpi/signal/work) + edge reads (goals/evidence)
  const [kpisResult, signalsResult, workResult, goalsResult, evidenceResult] =
    await Promise.all([
      callSpineRead(`/api/v1/spine/kpis${canonicalParams}`, authorization),
      callSpineRead(`/api/v1/spine/signals${canonicalParams}`, authorization),
      callSpineRead(`/api/v1/spine/work${workParams}`, authorization),
      // My Work is a personal surface — org-level edge feeds are not
      // fetched at all (they cannot be owner-scoped server-side).
      mine
        ? Promise.resolve(null)
        : callSpineTool(
            "get_goals",
            { limit: 10 },
            authorization?.replace(/^Bearer\s+/i, "") ?? undefined
          ),
      mine
        ? Promise.resolve(null)
        : callSpineTool(
            "get_evidence",
            { limit: 5 },
            authorization?.replace(/^Bearer\s+/i, "") ?? undefined
          ),
    ]);

  // Authorization denials propagate — a scoped read that spine rejected
  // must never silently degrade into an unscoped or empty-but-green render.
  for (const r of [kpisResult, signalsResult, workResult]) {
    if (r.status === 401 || r.status === 403) {
      return NextResponse.json(
        { error: "projection_not_authorized" },
        { status: r.status, headers: { "Cache-Control": "private, no-store" } }
      );
    }
  }

  const extractItems = (result: unknown, key: string): unknown[] => {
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
  };

  const rawGoals = extractItems(goalsResult, "goals");
  const rawEvidence = extractItems(evidenceResult, "evidence");
  // Edge rows carry no reliable domain FK — scoped projections keep only
  // provably in-domain rows; `mine` is a personal surface and omits
  // org-level goal/evidence feeds entirely.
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

  return NextResponse.json(
    {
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
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
