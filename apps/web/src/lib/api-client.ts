/**
 * IntegrateWise Unified API Client
 *
 * Architecture v3.6 — all requests route through Gateway Worker.
 * Auth: JWT + x-tenant-id + x-view-context
 *
 * Init: Call initApiClient() from App after auth/workspace mounts.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";
const STREAM_BASE = import.meta.env.VITE_STREAM_URL || "";

let _getAccessToken: (() => string | null) | null = null;
let _getTenantId: (() => string) | null = null;
let _getViewContext: (() => string) | null = null;

/** L1→L2: View context (activeCtx) for x-view-context header. WorkspaceShell updates this. */
const _viewContextRef = { current: "CTX_BIZOPS" };
export function setViewContext(ctx: string) {
  _viewContextRef.current = ctx;
}

/** L1→L2: Get current view context for API headers */
export function getViewContextValue(): string {
  return _viewContextRef.current;
}

export function initApiClient(config: {
  getAccessToken: () => string | null;
  getTenantId: () => string;
  getViewContext: () => string;
}) {
  _getAccessToken = config.getAccessToken;
  _getTenantId = config.getTenantId;
  _getViewContext = config.getViewContext;
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  body?: any;
  headers?: Record<string, string>;
  skipAuth?: boolean;
  timeout?: number;
  idempotencyKey?: string;
  approvalToken?: string;
  signal?: AbortSignal;
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
  details?: any;
}

export async function apiFetch<T = any>(
  path: string,
  options: ApiRequestOptions = {},
  label = "API"
): Promise<T> {
  if (!API_BASE) {
    const error: ApiError = {
      message: `API not configured. Set VITE_API_BASE_URL.`,
      status: 0,
      code: "API_NOT_CONFIGURED",
    };
    console.warn(`[ApiClient] ${label}: ${error.message} — ${path}`);
    throw error;
  }

  const url = `${API_BASE}${path}`;
  const method = options.method || "GET";
  const body = options.body;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const isUrlEncoded = typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams;
  const isBinaryBody =
    body instanceof Blob || body instanceof ArrayBuffer || ArrayBuffer.isView(body);
  const shouldJsonEncode =
    body !== undefined && !isFormData && !isUrlEncoded && !isBinaryBody && typeof body !== "string";
  const requestBody =
    body === undefined ? undefined : shouldJsonEncode ? JSON.stringify(body) : body;

  const headers: Record<string, string> = { ...options.headers };
  if (shouldJsonEncode && !headers["Content-Type"]) headers["Content-Type"] = "application/json";

  if (!options.skipAuth) {
    const token = _getAccessToken?.();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  headers["x-tenant-id"] = _getTenantId?.() || "default";
  const viewContext = _getViewContext?.() ?? _viewContextRef.current;
  if (viewContext) headers["x-view-context"] = viewContext;
  if (options.idempotencyKey) headers["x-idempotency-key"] = options.idempotencyKey;
  if (options.approvalToken) headers["x-approval-token"] = options.approvalToken;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeout || 30000);

  try {
    const res = await fetch(url, {
      method,
      headers,
      credentials: "include",
      signal: options.signal || controller.signal,
      ...(requestBody !== undefined ? { body: requestBody } : {}),
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      const errorBody = await res.text().catch(() => "Unknown error");
      let parsed: any;
      try {
        parsed = JSON.parse(errorBody);
      } catch {
        parsed = { message: errorBody };
      }
      const error: ApiError = {
        message: parsed.message || parsed.error || `${method} ${path} failed`,
        status: res.status,
        code: parsed.code,
        details: parsed.details,
      };
      console.error(`[ApiClient] ${label} ${method} ${path} → ${res.status}:`, error.message);
      throw error;
    }
    if (res.status === 204) return {} as T;
    return (await res.json()) as T;
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === "AbortError")
      throw { message: "Request timed out", status: 408, code: "TIMEOUT" } as ApiError;
    if (err.status) throw err;
    console.error(`[ApiClient] ${label}:`, err.message);
    throw { message: err.message || "Network error", status: 0, code: "NETWORK_ERROR" } as ApiError;
  }
}

export async function apiStream(
  path: string,
  options: ApiRequestOptions & {
    onChunk: (data: any) => void;
    onDone?: () => void;
    onError?: (error: ApiError) => void;
  }
): Promise<void> {
  if (!API_BASE) {
    options.onError?.({ message: "API not configured.", status: 0, code: "API_NOT_CONFIGURED" });
    return;
  }
  const url = `${API_BASE}${path}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "text/event-stream",
    ...options.headers,
  };
  const token = _getAccessToken?.();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  headers["x-tenant-id"] = _getTenantId?.() || "default";
  const viewContext = _getViewContext?.() ?? _viewContextRef.current;
  if (viewContext) headers["x-view-context"] = viewContext;

  try {
    const res = await fetch(url, {
      method: options.method || "POST",
      headers,
      credentials: "include",
      signal: options.signal,
      ...(options.body ? { body: JSON.stringify(options.body) } : {}),
    });
    if (!res.ok) {
      options.onError?.({ message: await res.text(), status: res.status, code: "STREAM_ERROR" });
      return;
    }
    const reader = res.body?.getReader();
    if (!reader) {
      options.onDone?.();
      return;
    }
    const decoder = new TextDecoder();
    let buffer = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6).trim();
          if (data === "[DONE]") {
            options.onDone?.();
            return;
          }
          try {
            options.onChunk(JSON.parse(data));
          } catch {
            options.onChunk(data);
          }
        }
      }
    }
    options.onDone?.();
  } catch (err: any) {
    if (err.name === "AbortError") return;
    options.onError?.({
      message: err.message || "Stream failed",
      status: 0,
      code: "STREAM_NETWORK_ERROR",
    });
  }
}

export const workspace = {
  /** L0→L3: Initialize workspace after onboarding. Persists tenant Spine config (domains + schema + industry). */
  initialize: (params: {
    connectedApps: string[];
    userName: string;
    role?: string;
    orgType?: string;
    activeCtx?: string;
    industry?: string;
    companySize?: string;
    userType?: string;
    departments?: string[];
    desiredOutcome?: string;
    workspaceName?: string;
    workspaceType?: string;
    /** "yes" = Entity 360 and Twin can read Knowledge UI; "no" = keep separate */
    linkKnowledgeUIToEntity360?: "yes" | "no";
  }) => apiFetch("/api/v1/workspace/initialize", { method: "POST", body: params }, "WorkspaceInit"),
  /** L3 Adaptive Spine: Seed domain-specific schema observations and expected fields for completeness. Call after initialize. */
  initializeSpine: (params: {
    domain?: string;
    connectors?: Record<string, boolean>;
    industry?: string;
  }) =>
    apiFetch(
      "/api/v1/workspace/initialize-spine",
      { method: "POST", body: params },
      "WorkspaceInitSpine"
    ),
  /** Resolve tenant_id → tenant's Spine schema + Depth Matrix. All stages use this to drive behavior. */
  getTenantConfig: () =>
    apiFetch<{
      tenant_id: string;
      domains: string[];
      active_ctx: string;
      org_type?: string;
      industry?: string;
      company_size?: string;
      user_type?: string;
      schema_version: string;
      depth_matrix_snapshot: Record<string, unknown>;
      connected_connectors: string[];
      updated_at?: string;
    }>("/api/v1/workspace/tenant-config", {}, "TenantConfig"),
  dashboard: (domain: string) =>
    apiFetch(`/api/v1/workspace/dashboard?domain=${domain}`, {}, `Dashboard(${domain})`),
  goals: () =>
    apiFetch<{ goals: unknown[]; metrics: unknown[] }>("/api/v1/workspace/goals", {}, "Goals"),
  space: (spaceType: string) =>
    apiFetch(`/api/v1/workspace/space/${spaceType}`, {}, `Space(${spaceType})`),
  view: (viewId: string, params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return apiFetch(`/api/v1/workspace/view/${viewId}${qs}`, {}, `View(${viewId})`);
  },
  navigation: () => apiFetch("/api/v1/workspace/navigation", {}, "Navigation"),

  /** No-Hallucination Library: discovery and grounding file URLs for AI context. */
  getAIContextUrls: () =>
    apiFetch<{
      discovery_url: string;
      human_readable_url: string;
      structured_context_url: string;
      library_base: string;
    }>("/api/v1/workspace/ai-context", {}, "AIContextUrls"),

  /** Python Intelligence: on-demand analyze (Spine-shaped payload). Returns recommended_action, confidence, reasoning, requires_approval, auto_execute. */
  pythonAnalyze: (payload: {
    signal_id: string;
    spine_id: string;
    workspace_id: string;
    domain_schema: string;
    hydration_bucket: string;
    entity_snapshot: Record<string, unknown>;
    recent_context?: unknown[];
    recent_knowledge?: unknown[];
  }) =>
    apiFetch<{
      signal_id: string;
      recommended_action: string;
      confidence: number;
      reasoning: string[];
      requires_approval: boolean;
      auto_execute: boolean;
    }>("/api/v1/workspace/python/analyze", { method: "POST", body: payload }, "PythonAnalyze"),
};

export const pipeline = {
  entities: (params?: { type?: string; status?: string; limit?: number; offset?: number }) => {
    const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
    return apiFetch(`/api/v1/pipeline/entities${qs}`, {}, "Entities");
  },
  entity: (entityId: string) =>
    apiFetch(`/api/v1/pipeline/entity/${entityId}`, {}, `Entity(${entityId})`),
  status: () => apiFetch("/api/v1/pipeline/status", {}, "PipelineStatus"),
  schema: (entityType?: string) => {
    const qs = entityType ? `?entity_type=${entityType}` : "";
    return apiFetch(`/api/v1/pipeline/schema${qs}`, {}, "Schema");
  },
  completeness: (entityId: string) =>
    apiFetch(`/api/v1/pipeline/completeness/${entityId}`, {}, `Completeness(${entityId})`),
};

export const connector = {
  list: () => apiFetch("/api/v1/connector/list", {}, "Connectors"),
  listOAuth: () => apiFetch("/api/v1/connectors/list", {}, "ConnectorsList"),
  /** Available connector catalog for discovery (id, name, domain, category, authType). */
  catalog: (params?: { departments?: string[]; industries?: string[] }) => {
    const sp = new URLSearchParams();
    if (params?.departments?.length) sp.set("departments", params.departments.join(","));
    if (params?.industries?.length) sp.set("industries", params.industries.join(","));
    const qs = sp.toString() ? `?${sp.toString()}` : "";
    return apiFetch<{
      connectors: Array<{
        id: string;
        name: string;
        domain: string;
        category: string;
        authType: string;
        authReady?: boolean;
        departments?: string[];
        industries?: string[];
      }>;
    }>(`/api/v1/connectors/catalog${qs}`, {}, "ConnectorsCatalog");
  },
  authorize: (provider: string) =>
    apiFetch<{
      authUrl: string | null;
      state: string | null;
      provider: string;
      authReady?: boolean;
      message?: string;
    }>(
      `/api/v1/connectors/${provider}/authorize?origin=${encodeURIComponent(window.location.origin)}`,
      { method: "GET" },
      `Authorize(${provider})`
    ),
  disconnect: (provider: string) =>
    apiFetch(
      `/api/v1/connectors/${provider}/disconnect`,
      { method: "POST" },
      `Disconnect(${provider})`
    ),
  status: (provider: string) =>
    apiFetch(`/api/v1/connectors/${provider}/status`, {}, `ConnectorStatus(${provider})`),
  callback: (provider: string, code: string, state: string) =>
    apiFetch<{ success: boolean; provider: string }>(
      `/api/v1/connectors/${provider}/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
      { method: "GET" },
      `Callback(${provider})`
    ),
  /** Trigger initial (creamy) sync after connect so basic details are hydrated. Auth wired after final testing. */
  triggerInitialSync: (provider: string) =>
    apiFetch<{ synced: number; entities?: unknown[]; next_cursor?: string }>(
      `/api/v1/connector/sync/${provider}/default`,
      { method: "POST", body: { phase: "creamy", limit: 50 } },
      `InitialSync(${provider})`
    ),
};

/** Domain accelerators — scoring and predictive analytics (Gateway → INTELLIGENCE /v1/accelerator/*). */
export const accelerator = {
  healthScore: (params?: { entity_id?: string; domain?: string }) => {
    const qs = params ? "?" + new URLSearchParams(params as Record<string, string>).toString() : "";
    return apiFetch(`/api/v1/intelligence/accelerator/health-score${qs}`, {}, "HealthScore");
  },
  churnPrediction: (params?: { entity_id?: string; horizon_days?: number }) => {
    const qs = params ? "?" + new URLSearchParams(params as Record<string, string>).toString() : "";
    return apiFetch(
      `/api/v1/intelligence/accelerator/churn-prediction${qs}`,
      {},
      "ChurnPrediction"
    );
  },
  revenueForecast: (params?: { period?: string; segment?: string }) => {
    const qs = params ? "?" + new URLSearchParams(params as Record<string, string>).toString() : "";
    return apiFetch(
      `/api/v1/intelligence/accelerator/revenue-forecast${qs}`,
      {},
      "RevenueForecast"
    );
  },
  pipelineVelocity: (params?: { pipeline_id?: string }) => {
    const qs = params ? "?" + new URLSearchParams(params as Record<string, string>).toString() : "";
    return apiFetch(
      `/api/v1/intelligence/accelerator/pipeline-velocity${qs}`,
      {},
      "PipelineVelocity"
    );
  },
  npsAnalysis: (params?: { segment?: string; period?: string }) => {
    const qs = params ? "?" + new URLSearchParams(params as Record<string, string>).toString() : "";
    return apiFetch(`/api/v1/intelligence/accelerator/nps-analysis${qs}`, {}, "NPSAnalysis");
  },
  dataQuality: (params?: { domain?: string; entity_type?: string }) => {
    const qs = params ? "?" + new URLSearchParams(params as Record<string, string>).toString() : "";
    return apiFetch(`/api/v1/intelligence/accelerator/data-quality${qs}`, {}, "DataQuality");
  },
};

export const knowledge = {
  search: (query: string, params?: { limit?: number; type?: string }) =>
    apiFetch(
      "/api/v1/knowledge/search",
      { method: "POST", body: { query, ...params } },
      "KnowledgeSearch"
    ),
  documents: (params?: { limit?: number; offset?: number }) => {
    const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
    return apiFetch(`/api/v1/knowledge/documents${qs}`, {}, "Documents");
  },
  upload: (file: File, metadata?: any) => {
    const formData = new FormData();
    formData.append("file", file);
    if (metadata) formData.append("metadata", JSON.stringify(metadata));
    return apiFetch("/api/v1/knowledge/upload", { method: "POST", body: formData }, "Upload");
  },
  sessions: (params?: { limit?: number }) => {
    const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
    return apiFetch(`/api/v1/knowledge/sessions${qs}`, {}, "AISessions");
  },
  /** Triage (Cloudflare AI): status, run consolidation, session triage, list results. See docs/TRIAGE_SERVICE.md. */
  triage: {
    status: () =>
      apiFetch<{
        success: boolean;
        data: {
          tenant_id: string;
          total_sessions: number;
          total_consolidated_memories: number;
          recent_promotions_24h: number;
          triage_pipeline: string[];
          schedules: Record<string, string>;
        };
      }>("/api/v1/knowledge/triage/status", {}, "TriageStatus"),
    run: (type: "hourly" | "daily" | "weekly") =>
      apiFetch<{
        success: boolean;
        data: { status: string; type: string; tenant_id: string; message: string };
      }>("/api/v1/knowledge/triage/run", { method: "POST", body: { type } }, "TriageRun"),
    session: (body: {
      session_id: string;
      summary: string;
      memories?: Array<{ text?: string; content?: string }>;
    }) =>
      apiFetch<{
        success: boolean;
        data: {
          session_id: string;
          priority: string;
          category: string;
          sentiment: string;
          reasoning: string;
        };
      }>("/api/v1/knowledge/triage/session", { method: "POST", body }, "TriageSession"),
    results: (params?: {
      platform?: string;
      priority?: string;
      limit?: number;
      offset?: number;
    }) => {
      const qs = params
        ? "?" + new URLSearchParams(params as Record<string, string>).toString()
        : "";
      return apiFetch<{
        success: boolean;
        data: { results: TriageResult[]; limit: number; offset: number };
      }>(`/api/v1/knowledge/triage/results${qs}`, {}, "TriageResults");
    },
    /** Flow C §17.2: Update triage item approval (approve → promote to compounding; discard/defer). */
    update: (id: string, action: "approve" | "discard" | "defer") =>
      apiFetch<{
        success: boolean;
        data: {
          id: string;
          approval_status: string;
          approved_by: string | null;
          approved_at: string | null;
        };
      }>(
        `/api/v1/knowledge/triage/${id}`,
        { method: "PATCH", body: { action } },
        `TriageUpdate(${action})`
      ),
  },
  /** Flow C: Inbox = triage space only (pending/deferred). GET /api/v1/knowledge/inbox. */
  inbox: (params?: { limit?: number; offset?: number }) => {
    const qs = params
      ? "?" +
        new URLSearchParams(
          Object.entries(params).flatMap(([k, v]) => (v == null ? [] : [[k, String(v)]]))
        ).toString()
      : "";
    return apiFetch<{
      success: boolean;
      data: { items: TriageResult[]; limit: number; offset: number };
    }>(`/api/v1/knowledge/inbox${qs}`, {}, "KnowledgeInbox");
  },
};

/** Single triage result row (from GET /v1/triage/results). */
export interface TriageResult {
  id: string;
  message_id: string;
  platform: string;
  content: string;
  priority: string;
  category: string;
  confidence: number | null;
  reasoning: string | null;
  sentiment: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

/** HITL approval item (pending or history). */
export interface HITLApproval {
  id: string;
  tenant_id: string;
  action_type?: string;
  target_tool?: string;
  status: string;
  payload?: {
    title?: string;
    description?: string;
    entity_type?: string;
    entity_id?: string;
    analysis?: string;
  };
  created_at?: string;
  approved_at?: string;
  approved_by?: string;
}

/** Audit log entry (from GET /api/v1/cognitive/audit). */
export interface AuditLogEntry {
  id?: string;
  tenant_id: string;
  user_id?: string;
  action: string;
  entity_id?: string;
  details?: Record<string, unknown>;
  source?: string;
  created_at?: string;
}

export const cognitive = {
  spineEntities: (params?: { type?: string; limit?: number; offset?: number }) => {
    const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
    return apiFetch(`/api/v1/cognitive/spine/entities${qs}`, {}, "SpineEntities");
  },
  evidence: (entityId: string) =>
    apiFetch(`/api/v1/cognitive/evidence/${entityId}`, {}, `Evidence(${entityId})`),
  signals: (params?: { severity?: string; agent?: string; entity_id?: string }) => {
    const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
    return apiFetch(`/api/v1/cognitive/signals${qs}`, {}, "CognitiveSignals");
  },
  think: (
    params: { entityId?: string; goalId?: string; query?: string },
    callbacks?: {
      onChunk?: (chunk: any) => void;
      onDone?: () => void;
      onError?: (err: any) => void;
    },
    signal?: AbortSignal
  ) =>
    apiStream("/api/v1/cognitive/think/analyze", {
      method: "POST",
      body: params,
      signal,
      onChunk: callbacks?.onChunk ?? (() => {}),
      onDone: callbacks?.onDone ?? (() => {}),
      onError: callbacks?.onError,
    }),
  hitlQueue: () =>
    apiFetch<{ approvals: HITLApproval[] }>("/api/v1/cognitive/hitl/queue", {}, "HITLQueue"),
  /** Backend expects { action_id, decision } */
  hitlAction: (actionId: string, decision: "approve" | "deny", reason?: string) =>
    apiFetch(
      "/api/v1/cognitive/hitl/queue",
      {
        method: "POST",
        body: { action_id: actionId, decision, reason },
      },
      `HITL(${decision})`
    ),
  /** Approved/denied actions for Governance UI */
  approvalHistory: (params?: { status?: "approved" | "denied"; limit?: number }) => {
    const sp = new URLSearchParams();
    if (params?.status) sp.set("status", params.status);
    if (params?.limit != null) sp.set("limit", String(params.limit));
    const qs = sp.toString() ? `?${sp.toString()}` : "";
    return apiFetch<{ items: HITLApproval[] }>(
      `/api/v1/cognitive/hitl/history${qs}`,
      {},
      "ApprovalHistory"
    );
  },
  /** Audit log entries (action.approve, action.deny, etc.) */
  auditLog: (params?: { limit?: number }) => {
    const qs = params?.limit != null ? `?limit=${params.limit}` : "";
    return apiFetch<{ entries: AuditLogEntry[] }>(`/api/v1/cognitive/audit${qs}`, {}, "AuditLog");
  },
  act: (actionId: string, approvalToken: string) =>
    apiFetch(
      "/api/v1/cognitive/act/execute",
      {
        method: "POST",
        body: { actionId },
        approvalToken,
      },
      `Act(${actionId})`
    ),
  policies: () => apiFetch("/api/v1/cognitive/govern/policies", {}, "Policies"),
  contextToTruth: (params: {
    sessionId: string;
    entities: Array<{ type: string; data: Record<string, any> }>;
    confidence: number;
  }) =>
    apiFetch(
      "/api/v1/cognitive/context-to-truth",
      { method: "POST", body: params },
      "ContextToTruth"
    ),

  /** Twin: proactive suggestions + persona (Spine + Context). */
  twinProactive: () =>
    apiFetch<{
      tenant_id: string;
      persona?: {
        industry: string | null;
        departments: string[];
        user_type: string | null;
        company_size: string | null;
      };
      suggestions: any[];
      generated_at: string;
    }>("/api/v1/cognitive/twin/proactive", {}, "TwinProactive"),
  twinMemories: (params?: { entity_id?: string; goal_id?: string; limit?: number }) => {
    const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
    return apiFetch(`/api/v1/cognitive/twin/memories${qs}`, {}, "TwinMemories");
  },
  /** Twin act inside THINK: draft_only returns suggested steps; else GOVERN + ACT. */
  twinAct: (params: {
    action_key: string;
    entity_type?: string;
    entity_id?: string;
    parameters?: Record<string, any>;
    draft_only?: boolean;
  }) => apiFetch("/api/v1/cognitive/twin/act", { method: "POST", body: params }, "TwinAct"),

  /** Insights: general list. */
  insights: (params?: { limit?: number; insight_type?: string }) => {
    const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
    return apiFetch(`/api/v1/cognitive/insights${qs}`, {}, "Insights");
  },
  /** Daily insights by user persona (department, industry). */
  insightsDaily: () =>
    apiFetch<{ tenant_id: string; persona: any; daily_insights: any[]; generated_at: string }>(
      "/api/v1/cognitive/insights/daily",
      {},
      "InsightsDaily"
    ),
  /** Workflow ideas by user persona (department × industry). */
  insightsWorkflowIdeas: () =>
    apiFetch<{ tenant_id: string; persona: any; workflow_ideas: any[]; generated_at: string }>(
      "/api/v1/cognitive/insights/workflow-ideas",
      {},
      "InsightsWorkflowIdeas"
    ),
};

export const intelligence = {
  signals: (params?: {
    severity?: string;
    agent?: string;
    entity_id?: string;
    goal_id?: string;
  }) => {
    const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
    return apiFetch(`/api/v1/intelligence/signals${qs}`, {}, "Signals");
  },
  situations: () => apiFetch("/api/v1/intelligence/situations", {}, "Situations"),
  agents: () => apiFetch("/api/v1/intelligence/agents", {}, "Agents"),
};

export function getApiBaseUrl(): string {
  return API_BASE;
}

/**
 * Auth + tenant headers for direct fetch calls (e.g. analytics conversion/performance).
 * Used by conversion-optimizer and performance-monitor when they bypass apiFetch().
 */
export function getAnalyticsHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = _getAccessToken?.();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  headers["x-tenant-id"] = _getTenantId?.() || "default";
  return headers;
}

/**
 * Track landing/conversion events (POST /api/v1/analytics/events). No auth required; used by landing CTAs.
 * Fire-and-forget; does not throw. FULL_DATA_FLOW_FROM_LANDING §1.3, §18.8.
 */
export function trackAnalyticsEvent(event: {
  event_type: string;
  page_url?: string;
  funnel_step?: string;
  metadata?: Record<string, unknown>;
}): void {
  const base = getApiBaseUrl();
  if (!base) return;
  const url = `${base.replace(/\/$/, "")}/api/v1/analytics/events`;
  const headers = getAnalyticsHeaders();
  const body = JSON.stringify({
    event_type: event.event_type,
    page_url: event.page_url ?? (typeof window !== "undefined" ? window.location.href : undefined),
    funnel_step: event.funnel_step,
    metadata: event.metadata,
  });
  fetch(url, { method: "POST", headers, body }).catch(() => {});
}

export function getStreamUrl(): string {
  if (STREAM_BASE) return STREAM_BASE;
  if (API_BASE) {
    const base = API_BASE.replace(/\/$/, "");
    return base.includes("/stream") ? base : `${base}/stream`;
  }
  return "";
}
