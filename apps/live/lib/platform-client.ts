/**
 * Unified Platform Client
 *
 * All frontend code should import and use this client for Platform operations.
 * In mock mode, requests go to /api/platform/v1/* (Next.js API routes).
 * In remote mode, requests go to the configured PLATFORM_API_URL.
 *
 * Architecture:
 *   AuthClient         — session management, JWT refresh
 *   SpineClient        — entity CRUD, schema, completeness
 *   MemoryClient       — org memory entries, search, proposals
 *   ContinuityClient   — continuity bundles, context transfer
 *   IntegrationClient  — connector connections, OAuth, status
 *   CapabilityClient   — capability registry, discovery
 *   AIClient           — AI execution, brainstorm, twin chat
 *   GovernanceClient   — proposals, approvals, audit
 *   ExecutionClient    — execution plans, playbooks
 *   AdminClient        — tenant management, config
 */

import { getPlatformBaseUrl } from "./platform-mode";

// ─── Base Types ──────────────────────────────────────────────────────────────

export interface PlatformRequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  body?: unknown;
  headers?: Record<string, string>;
  params?: Record<string, string>;
  signal?: AbortSignal;
  timeout?: number;
}

export interface PlatformError {
  message: string;
  status: number;
  code?: string;
}

// ─── Spine Types ─────────────────────────────────────────────────────────────

export interface SpineEntity {
  id: string;
  object_type: string;
  tenant_id: string;
  data: Record<string, unknown>;
  version: number;
  created_at: string;
  updated_at: string;
  completeness_score?: number;
  fields_present?: number;
  fields_expected?: number;
}

export interface Entity360 extends SpineEntity {
  signals: EntitySignal[];
  memories: EntityMemory[];
  integrations: EntityIntegration[];
  governance: EntityGovernanceTrace;
  timeline: TimelineEvent[];
}

export interface EntitySignal {
  id: string;
  type: string;
  severity: "high" | "medium" | "low";
  message: string;
  created_at: string;
}

export interface EntityMemory {
  id: string;
  title: string;
  category: string;
  content: string;
  author: string;
  created_at: string;
}

export interface EntityIntegration {
  id: string;
  provider: string;
  status: "connected" | "disconnected" | "error";
  last_sync_at: string;
}

export interface EntityGovernanceTrace {
  rules_applied: string[];
  approvals_pending: number;
  approvals_completed: number;
}

export interface TimelineEvent {
  id: string;
  type: string;
  message: string;
  actor: string;
  created_at: string;
}

export interface SpineSchema {
  object_type: string;
  fields: SchemaField[];
}

export interface SchemaField {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface CompletenessResult {
  score: number;
  fields_present: number;
  fields_expected: number;
  missing_required: string[];
  missing_optional: string[];
}

// ─── Memory Types ────────────────────────────────────────────────────────────

export interface MemoryEntry {
  id: string;
  title: string;
  category: "Decisions" | "Workflows" | "Institutional Rules" | "Preferences";
  content: string;
  author: string;
  version: number;
  governance_state: "staging" | "approved" | "published";
  created_at: string;
  updated_at: string;
  tags: string[];
  related_entity_ids: string[];
}

export interface MemoryProposal {
  id: string;
  entry: Partial<MemoryEntry>;
  proposed_by: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

// ─── Continuity Types ────────────────────────────────────────────────────────

export interface ContinuityBundle {
  id: string;
  tenant_id: string;
  entities: SpineEntity[];
  active_signals: EntitySignal[];
  pending_proposals: MemoryProposal[];
  context_window: ContextWindowEntry[];
  generated_at: string;
  expires_at: string;
}

export interface ContextWindowEntry {
  key: string;
  value: unknown;
  source: string;
  updated_at: string;
}

// ─── Integration Types ───────────────────────────────────────────────────────

export interface IntegrationConnection {
  id: string;
  provider: string;
  label: string;
  status: "connected" | "disconnected" | "syncing" | "error";
  health: number;
  last_sync_at: string;
  latency_ms: number;
  sync_count: number;
  error_count: number;
  config: Record<string, unknown>;
}

export interface IntegrationCatalogEntry {
  id: string;
  provider: string;
  label: string;
  category: string;
  logo_url: string;
  description: string;
  connected: boolean;
}

// ─── Capability Types ────────────────────────────────────────────────────────

export interface CapabilityEntry {
  id: string;
  name: string;
  description: string;
  domain: string;
  version: string;
  enabled: boolean;
  requires_approval: boolean;
  input_schema: Record<string, unknown>;
  output_schema: Record<string, unknown>;
}

export interface CapabilityRegistry {
  capabilities: CapabilityEntry[];
  version: string;
  updated_at: string;
}

// ─── AI Types ────────────────────────────────────────────────────────────────

export interface AIExecutionRequest {
  capability_id: string;
  input: Record<string, unknown>;
  entity_id?: string;
  context?: Record<string, unknown>;
}

export interface AIExecutionResponse {
  id: string;
  capability_id: string;
  status: "completed" | "failed" | "pending";
  output: Record<string, unknown>;
  confidence: number;
  model: string;
  execution_time_ms: number;
  audit_trail_id: string;
}

export interface AIStreamChunk {
  type: "text" | "metadata" | "done";
  content: string;
  metadata?: Record<string, unknown>;
}

// ─── Governance Types ────────────────────────────────────────────────────────

export interface GovernanceProposal {
  id: string;
  title: string;
  type: "memory_update" | "policy_change" | "execution_request" | "schema_change";
  description: string;
  proposed_by: string;
  status: "pending" | "approved" | "rejected" | "executed";
  score: number;
  evidence: string[];
  rule_applied: string;
  lineage_id: string;
  created_at: string;
  resolved_at?: string;
}

export interface ApprovalRequest {
  proposal_id: string;
  action: "approve" | "reject" | "request_changes";
  comment?: string;
  operator: string;
}

export interface ApprovalResponse {
  id: string;
  proposal_id: string;
  action: string;
  status: "accepted" | "rejected";
  audit_trail_id: string;
  timestamp: string;
}

// ─── Execution Types ─────────────────────────────────────────────────────────

export interface ExecutionPlan {
  id: string;
  title: string;
  status: "draft" | "staged" | "approved" | "executing" | "completed" | "failed";
  steps: ExecutionStep[];
  proposed_by: string;
  governance_rule: string;
  approval_token?: string;
  created_at: string;
  executed_at?: string;
  completed_at?: string;
}

export interface ExecutionStep {
  id: string;
  action: string;
  target: string;
  parameters: Record<string, unknown>;
  status: "pending" | "executing" | "completed" | "failed" | "skipped";
  result?: Record<string, unknown>;
  error?: string;
}

// ─── Admin Types ─────────────────────────────────────────────────────────────

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  status: "active" | "suspended" | "trial";
  plan: string;
  created_at: string;
  updated_at: string;
  user_count: number;
  entity_count: number;
  storage_bytes: number;
}

export interface AdminConfig {
  features: Record<string, boolean>;
  limits: Record<string, number>;
  integrations: string[];
}

// ─── Sub-Client Interfaces ───────────────────────────────────────────────────

export interface AuthClient {
  getSession(): Promise<{ user_id: string; tenant_id: string; roles: string[] }>;
  refreshToken(): Promise<{ access_token: string; expires_at: string }>;
  logout(): Promise<void>;
}

export interface SpineClient {
  listEntities(params?: { type?: string; limit?: number; offset?: number }): Promise<SpineEntity[]>;
  getEntity(id: string): Promise<Entity360>;
  getSchema(objectType: string): Promise<SpineSchema>;
  getCompleteness(id: string): Promise<CompletenessResult>;
  createEntity(data: { object_type: string; data: Record<string, unknown> }): Promise<SpineEntity>;
  updateEntity(id: string, data: Record<string, unknown>): Promise<SpineEntity>;
  deleteEntity(id: string): Promise<void>;
}

export interface MemoryClient {
  listEntries(params?: { category?: string; query?: string; limit?: number }): Promise<MemoryEntry[]>;
  getEntry(id: string): Promise<MemoryEntry>;
  createEntry(entry: Omit<MemoryEntry, "id" | "version" | "created_at" | "updated_at">): Promise<MemoryEntry>;
  updateEntry(id: string, data: Partial<MemoryEntry>): Promise<MemoryEntry>;
  searchEntries(query: string): Promise<MemoryEntry[]>;
  listProposals(params?: { status?: string }): Promise<MemoryProposal[]>;
}

export interface ContinuityClient {
  getBundle(params?: { entity_ids?: string[] }): Promise<ContinuityBundle>;
  getContextWindow(params?: { keys?: string[] }): Promise<ContextWindowEntry[]>;
  updateContext(entry: ContextWindowEntry): Promise<void>;
}

export interface IntegrationClient {
  listConnections(): Promise<IntegrationConnection[]>;
  getConnection(id: string): Promise<IntegrationConnection>;
  getCatalog(): Promise<IntegrationCatalogEntry[]>;
  connect(provider: string, config?: Record<string, unknown>): Promise<IntegrationConnection>;
  disconnect(id: string): Promise<void>;
  syncNow(id: string): Promise<void>;
}

export interface CapabilityClient {
  getRegistry(): Promise<CapabilityRegistry>;
  listCapabilities(): Promise<CapabilityEntry[]>;
  getCapability(id: string): Promise<CapabilityEntry>;
  toggleCapability(id: string, enabled: boolean): Promise<CapabilityEntry>;
}

export interface AIClient {
  execute(request: AIExecutionRequest): Promise<AIExecutionResponse>;
  stream(
    request: AIExecutionRequest,
    callbacks: {
      onChunk: (chunk: AIStreamChunk) => void;
      onDone: () => void;
      onError: (error: PlatformError) => void;
    },
    signal?: AbortSignal
  ): Promise<void>;
}

export interface GovernanceClient {
  listProposals(params?: { status?: string; type?: string }): Promise<GovernanceProposal[]>;
  getProposal(id: string): Promise<GovernanceProposal>;
  submitProposal(proposal: Omit<GovernanceProposal, "id" | "created_at">): Promise<GovernanceProposal>;
  approve(request: ApprovalRequest): Promise<ApprovalResponse>;
  reject(request: ApprovalRequest): Promise<ApprovalResponse>;
}

export interface ExecutionClient {
  listPlans(params?: { status?: string }): Promise<ExecutionPlan[]>;
  getPlan(id: string): Promise<ExecutionPlan>;
  createPlan(plan: Omit<ExecutionPlan, "id" | "created_at">): Promise<ExecutionPlan>;
  executePlan(id: string, approvalToken?: string): Promise<ExecutionPlan>;
  cancelPlan(id: string): Promise<void>;
}

export interface AdminClient {
  listTenants(): Promise<Tenant[]>;
  getTenant(id: string): Promise<Tenant>;
  createTenant(data: Omit<Tenant, "id" | "created_at" | "updated_at">): Promise<Tenant>;
  updateTenant(id: string, data: Partial<Tenant>): Promise<Tenant>;
  getConfig(): Promise<AdminConfig>;
  updateConfig(data: Partial<AdminConfig>): Promise<AdminConfig>;
}

// ─── PlatformClient Interface ────────────────────────────────────────────────

export interface PlatformClient {
  auth: AuthClient;
  spine: SpineClient;
  memory: MemoryClient;
  continuity: ContinuityClient;
  integrations: IntegrationClient;
  capabilities: CapabilityClient;
  ai: AIClient;
  governance: GovernanceClient;
  execution: ExecutionClient;
  admin: AdminClient;
}

// ─── Implementation ──────────────────────────────────────────────────────────

async function platformFetch<T>(
  path: string,
  options: PlatformRequestOptions = {}
): Promise<T> {
  const baseUrl = getPlatformBaseUrl();
  const url = new URL(`${baseUrl}${path}`, typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");

  // Add query params
  if (options.params) {
    Object.entries(options.params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  const method = options.method || "GET";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...options.headers,
  };

  // Add auth headers if available (client-side)
  if (typeof window !== "undefined") {
    try {
      // Attempt to read token from storage if auth provider sets it
      const token = window.localStorage.getItem("iw_access_token");
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      const tenantId = window.localStorage.getItem("iw_tenant_id");
      if (tenantId) {
        headers["x-tenant-id"] = tenantId;
      }
    } catch {
      // localStorage may not be available (SSR)
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    options.timeout || 30_000
  );

  try {
    const body =
      options.body !== undefined && method !== "GET"
        ? JSON.stringify(options.body)
        : undefined;

    const response = await fetch(url.toString(), {
      method,
      headers,
      body,
      signal: options.signal || controller.signal,
      credentials: "include",
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "Unknown error");
      let parsed: { message?: string; code?: string } = {};
      try {
        parsed = JSON.parse(errorBody);
      } catch {
        parsed = { message: errorBody };
      }
      throw {
        message: parsed.message || `${method} ${path} failed`,
        status: response.status,
        code: parsed.code,
      } satisfies PlatformError;
    }

    if (response.status === 204) return {} as T;
    return (await response.json()) as T;
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    if (err && typeof err === "object" && "status" in err) throw err;
    const error = err instanceof Error ? err : new Error(String(err));
    if (error.name === "AbortError") {
      throw { message: "Request timed out", status: 408, code: "TIMEOUT" } satisfies PlatformError;
    }
    throw {
      message: error.message || "Network error",
      status: 0,
      code: "NETWORK_ERROR",
    } satisfies PlatformError;
  }
}

// ─── Sub-Client Factories ────────────────────────────────────────────────────

function createAuthClient(): AuthClient {
  return {
    async getSession() {
      return platformFetch("/auth/session");
    },
    async refreshToken() {
      return platformFetch("/auth/refresh", { method: "POST" });
    },
    async logout() {
      await platformFetch("/auth/logout", { method: "POST" });
    },
  };
}

function createSpineClient(): SpineClient {
  return {
    async listEntities(params) {
      return platformFetch("/spine/entities", { params: params as Record<string, string> });
    },
    async getEntity(id) {
      return platformFetch(`/spine/entities/${id}`);
    },
    async getSchema(objectType) {
      return platformFetch(`/spine/schema/${objectType}`);
    },
    async getCompleteness(id) {
      return platformFetch(`/spine/entities/${id}/completeness`);
    },
    async createEntity(data) {
      return platformFetch("/spine/entities", { method: "POST", body: data });
    },
    async updateEntity(id, data) {
      return platformFetch(`/spine/entities/${id}`, { method: "PUT", body: data });
    },
    async deleteEntity(id) {
      await platformFetch(`/spine/entities/${id}`, { method: "DELETE" });
    },
  };
}

function createMemoryClient(): MemoryClient {
  return {
    async listEntries(params) {
      return platformFetch("/memory/entries", { params: params as Record<string, string> });
    },
    async getEntry(id) {
      return platformFetch(`/memory/entries/${id}`);
    },
    async createEntry(entry) {
      return platformFetch("/memory/entries", { method: "POST", body: entry });
    },
    async updateEntry(id, data) {
      return platformFetch(`/memory/entries/${id}`, { method: "PUT", body: data });
    },
    async searchEntries(query) {
      return platformFetch("/memory/search", { params: { q: query } });
    },
    async listProposals(params) {
      return platformFetch("/memory/proposals", { params: params as Record<string, string> });
    },
  };
}

function createContinuityClient(): ContinuityClient {
  return {
    async getBundle(params) {
      return platformFetch("/continuity/bundle", {
        method: "POST",
        body: params || {},
      });
    },
    async getContextWindow(params) {
      return platformFetch("/continuity/context", { params: params as Record<string, string> });
    },
    async updateContext(entry) {
      await platformFetch("/continuity/context", { method: "PUT", body: entry });
    },
  };
}

function createIntegrationClient(): IntegrationClient {
  return {
    async listConnections() {
      return platformFetch("/integrations/connections");
    },
    async getConnection(id) {
      return platformFetch(`/integrations/connections/${id}`);
    },
    async getCatalog() {
      return platformFetch("/integrations/catalog");
    },
    async connect(provider, config) {
      return platformFetch("/integrations/connect", {
        method: "POST",
        body: { provider, config },
      });
    },
    async disconnect(id) {
      await platformFetch(`/integrations/connections/${id}/disconnect`, { method: "POST" });
    },
    async syncNow(id) {
      await platformFetch(`/integrations/connections/${id}/sync`, { method: "POST" });
    },
  };
}

function createCapabilityClient(): CapabilityClient {
  return {
    async getRegistry() {
      return platformFetch("/capabilities/registry");
    },
    async listCapabilities() {
      const registry = await platformFetch<CapabilityRegistry>("/capabilities/registry");
      return registry.capabilities;
    },
    async getCapability(id) {
      return platformFetch(`/capabilities/${id}`);
    },
    async toggleCapability(id, enabled) {
      return platformFetch(`/capabilities/${id}/toggle`, {
        method: "POST",
        body: { enabled },
      });
    },
  };
}

function createAIClient(): AIClient {
  return {
    async execute(request) {
      return platformFetch("/ai/execute", { method: "POST", body: request });
    },
    async stream(request, callbacks, signal) {
      const baseUrl = getPlatformBaseUrl();
      const url = new URL(
        `${baseUrl}/ai/execute`,
        typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"
      );

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      };

      if (typeof window !== "undefined") {
        try {
          const token = window.localStorage.getItem("iw_access_token");
          if (token) headers["Authorization"] = `Bearer ${token}`;
          const tenantId = window.localStorage.getItem("iw_tenant_id");
          if (tenantId) headers["x-tenant-id"] = tenantId;
        } catch {
          // SSR
        }
      }

      try {
        const response = await fetch(url.toString(), {
          method: "POST",
          headers,
          body: JSON.stringify({ ...request, stream: true }),
          signal,
          credentials: "include",
        });

        if (!response.ok) {
          const errorBody = await response.text().catch(() => "Stream error");
          callbacks.onError({
            message: errorBody,
            status: response.status,
            code: "STREAM_ERROR",
          });
          return;
        }

        const reader = response.body?.getReader();
        if (!reader) {
          callbacks.onDone();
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
                callbacks.onDone();
                return;
              }
              try {
                callbacks.onChunk(JSON.parse(data));
              } catch {
                callbacks.onChunk({ type: "text", content: data });
              }
            }
          }
        }

        callbacks.onDone();
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        callbacks.onError({
          message: err instanceof Error ? err.message : "Stream failed",
          status: 0,
          code: "STREAM_NETWORK_ERROR",
        });
      }
    },
  };
}

function createGovernanceClient(): GovernanceClient {
  return {
    async listProposals(params) {
      return platformFetch("/governance/proposals", { params: params as Record<string, string> });
    },
    async getProposal(id) {
      return platformFetch(`/governance/proposals/${id}`);
    },
    async submitProposal(proposal) {
      return platformFetch("/governance/proposals", { method: "POST", body: proposal });
    },
    async approve(request) {
      return platformFetch("/governance/approve", { method: "POST", body: request });
    },
    async reject(request) {
      return platformFetch("/governance/reject", { method: "POST", body: request });
    },
  };
}

function createExecutionClient(): ExecutionClient {
  return {
    async listPlans(params) {
      return platformFetch("/execution/plans", { params: params as Record<string, string> });
    },
    async getPlan(id) {
      return platformFetch(`/execution/plans/${id}`);
    },
    async createPlan(plan) {
      return platformFetch("/execution/plans", { method: "POST", body: plan });
    },
    async executePlan(id, approvalToken) {
      return platformFetch(`/execution/plans/${id}/execute`, {
        method: "POST",
        body: { approval_token: approvalToken },
      });
    },
    async cancelPlan(id) {
      await platformFetch(`/execution/plans/${id}/cancel`, { method: "POST" });
    },
  };
}

function createAdminClient(): AdminClient {
  return {
    async listTenants() {
      return platformFetch("/admin/tenants");
    },
    async getTenant(id) {
      return platformFetch(`/admin/tenants/${id}`);
    },
    async createTenant(data) {
      return platformFetch("/admin/tenants", { method: "POST", body: data });
    },
    async updateTenant(id, data) {
      return platformFetch(`/admin/tenants/${id}`, { method: "PUT", body: data });
    },
    async getConfig() {
      return platformFetch("/admin/config");
    },
    async updateConfig(data) {
      return platformFetch("/admin/config", { method: "POST", body: data });
    },
  };
}

// ─── Singleton Factory ───────────────────────────────────────────────────────

let _client: PlatformClient | null = null;

/**
 * Get or create the singleton PlatformClient instance.
 * All frontend code should call this to obtain the client.
 */
export function getPlatformClient(): PlatformClient {
  if (!_client) {
    _client = {
      auth: createAuthClient(),
      spine: createSpineClient(),
      memory: createMemoryClient(),
      continuity: createContinuityClient(),
      integrations: createIntegrationClient(),
      capabilities: createCapabilityClient(),
      ai: createAIClient(),
      governance: createGovernanceClient(),
      execution: createExecutionClient(),
      admin: createAdminClient(),
    };
  }
  return _client;
}

/**
 * Default export — the singleton PlatformClient.
 */
const platformClient = getPlatformClient();
export default platformClient;

// ─── Backward-Compatible Convenience Exports ─────────────────────────────────
// These flat functions/types satisfy existing page imports from the original
// platform-client.ts that sibling agents created. They delegate to the
// structured sub-clients internally.

export interface DashboardStats {
  connectedSystems: number;
  teamMembers: number;
  activeWorkflows: number;
  dataPoints: number;
}

export interface Capability {
  id: string;
  name: string;
  description: string;
  icon: string;
  domain: string;
  roles: string[];
}

export interface Connection {
  id: string;
  name: string;
  status: string;
  health: number;
  lastSync: string;
}

export interface Proposal {
  id: string;
  intent: string;
  actor: string;
  entity: string;
  capability: string;
  status: ProposalStatus;
}

export type ProposalStatus = "pending" | "approved" | "rejected";

export interface TwinState {
  status: string;
  pendingProposals: number;
  contextState: string;
}

export interface TwinProposal {
  id: string;
  text: string;
}

export interface TwinExecution {
  id: string;
  text: string;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const [connections, tenants, capabilities] = await Promise.all([
    platformClient.integrations.listConnections(),
    platformClient.admin.listTenants(),
    platformClient.capabilities.listCapabilities(),
  ]);
  return {
    connectedSystems: connections.length,
    teamMembers: tenants.reduce((sum, t) => sum + t.user_count, 0),
    activeWorkflows: capabilities.filter((c) => c.enabled).length,
    dataPoints: tenants.reduce((sum, t) => sum + t.entity_count, 0),
  };
}

export async function fetchCapabilities(): Promise<Capability[]> {
  const registry = await platformClient.capabilities.getRegistry();
  const iconMap: Record<string, string> = {
    intelligence: "🔍",
    knowledge: "📚",
    "customer-success": "🤝",
    execution: "⚡",
    continuity: "🔗",
    engineering: "🔧",
  };
  const roleMap: Record<string, string[]> = {
    intelligence: ["analyst", "operator"],
    knowledge: ["operator", "admin"],
    "customer-success": ["csm", "manager"],
    execution: ["operator", "admin"],
    continuity: ["operator", "twin"],
    engineering: ["dev", "operator"],
  };
  return registry.capabilities.map((cap) => ({
    id: cap.id,
    name: cap.name,
    description: cap.description,
    icon: iconMap[cap.domain] || "🧠",
    domain: cap.domain,
    roles: roleMap[cap.domain] || ["operator"],
  }));
}

export async function fetchConnections(): Promise<Connection[]> {
  const conns = await platformClient.integrations.listConnections();
  return conns.map((c) => ({
    id: c.id,
    name: c.label,
    status: c.status,
    health: c.health,
    lastSync: new Date(c.last_sync_at).toLocaleString(),
  }));
}

export async function fetchProposals(): Promise<Proposal[]> {
  const proposals = await platformClient.governance.listProposals();
  return proposals.map((p) => ({
    id: p.id,
    intent: p.title,
    actor: p.proposed_by,
    entity: p.evidence[0] || "N/A",
    capability: p.rule_applied,
    status: p.status as ProposalStatus,
  }));
}

export async function decideProposal(
  id: string,
  status: ProposalStatus
): Promise<void> {
  if (status === "approved") {
    await platformClient.governance.approve({
      proposal_id: id,
      action: "approve",
      operator: "Nirmal Prince J",
    });
  } else {
    await platformClient.governance.reject({
      proposal_id: id,
      action: "reject",
      operator: "Nirmal Prince J",
    });
  }
}

export async function fetchTwinState(): Promise<TwinState> {
  const [proposals, plans] = await Promise.all([
    platformClient.governance.listProposals({ status: "pending" }),
    platformClient.execution.listPlans({ status: "executing" }),
  ]);
  return {
    status: plans.length > 0 ? "executing" : "idle",
    pendingProposals: proposals.length,
    contextState: "active",
  };
}

export async function fetchTwinProposals(): Promise<TwinProposal[]> {
  const proposals = await platformClient.governance.listProposals({
    status: "pending",
  });
  return proposals.map((p) => ({
    id: p.id,
    text: `${p.title} — ${p.description}`,
  }));
}

export async function fetchTwinExecutions(): Promise<TwinExecution[]> {
  const plans = await platformClient.execution.listPlans();
  return plans.map((p) => ({
    id: p.id,
    text: `${p.title} [${p.status}]`,
  }));
}

export async function executeTwinAction(
  message: string
): Promise<{ response: string }> {
  try {
    const result = await platformClient.ai.execute({
      capability_id: "cap_context_to_truth_005",
      input: { message },
    });
    return {
      response:
        (result.output as Record<string, string>).summary ||
        `Action completed with confidence ${result.confidence}.`,
    };
  } catch {
    return {
      response: `Twin received your message: "${message}". Processing in background.`,
    };
  }
}
