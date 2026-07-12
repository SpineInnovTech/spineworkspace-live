/**
 * @integratewise/sdk — Client Interface
 *
 * This is the public API every frontend uses.
 * Stable across all tools (Lovable, v0, Replit, Electron, Next.js).
 */

import type {
  IntegrateWiseClientOptions,
  PlatformResponse,
  Entity,
  EntityId,
  EntityType,
  EntityBundle,
  EntityRef,
  CapabilityId,
  Capability,
  CapabilityOutput,
  Memory,
  MemoryRef,
  MemoryScope,
  MemorySearchResult,
  Proposal,
  ProposalId,
  Approval,
  SearchQuery,
  ToolRef,
  ProviderRef,
  WorkflowHandle,
  WorkflowRef,
  Signal,
  WorkbenchLens,
  ExecSummary,
  AnalyticsQuery,
  AnalyticsResult,
  ListOptions,
  CreateEntityRequest,
  UpdateEntityRequest,
} from "./types";

export class IntegrateWise {
  private baseUrl: string;
  private tenant: string;
  private identity: string;
  private runtime: string;
  private timeout: number;

  constructor(options: IntegrateWiseClientOptions) {
    this.baseUrl = options.baseUrl || "https://api.integratewise.ai";
    this.tenant = options.tenant;
    this.identity = options.identity;
    this.runtime = options.runtime;
    this.timeout = options.timeout || 30000;
  }

  // =========================================================================
  // ENTITY CRUD
  // =========================================================================

  accounts = {
    list: (filters?: ListOptions): Promise<PlatformResponse<Entity[]>> => {
      return this._request("read", "/capabilities/accounts-list", { filters });
    },
    get: (id: EntityId): Promise<PlatformResponse<Entity>> => {
      return this._request("read", `/entities/${id}`, {});
    },
    create: (data: CreateEntityRequest): Promise<PlatformResponse<Entity>> => {
      return this._request("write", "/capabilities/accounts-create", { data });
    },
    update: (id: EntityId, data: UpdateEntityRequest): Promise<PlatformResponse<Entity>> => {
      return this._request("write", `/entities/${id}`, { data });
    },
    health: (id: EntityId): Promise<PlatformResponse<{ score: number; status: string }>> => {
      return this._request("read", "/capabilities/account-health", { account: id });
    },
    renewalRisk: (id: EntityId): Promise<PlatformResponse<{ risk: number; signals: string[] }>> => {
      return this._request("read", "/capabilities/renewal-risk", { account: id });
    },
  };

  contacts = {
    list: (filters?: ListOptions): Promise<PlatformResponse<Entity[]>> => {
      return this._request("read", "/capabilities/contacts-list", { filters });
    },
    get: (id: EntityId): Promise<PlatformResponse<Entity>> => {
      return this._request("read", `/entities/${id}`, {});
    },
    create: (data: CreateEntityRequest): Promise<PlatformResponse<Entity>> => {
      return this._request("write", "/capabilities/contacts-create", { data });
    },
  };

  companies = {
    list: (filters?: ListOptions): Promise<PlatformResponse<Entity[]>> => {
      return this._request("read", "/capabilities/companies-list", { filters });
    },
    get: (id: EntityId): Promise<PlatformResponse<Entity>> => {
      return this._request("read", `/entities/${id}`, {});
    },
  };

  opportunities = {
    list: (filters?: ListOptions): Promise<PlatformResponse<Entity[]>> => {
      return this._request("read", "/capabilities/opportunities-list", { filters });
    },
    get: (id: EntityId): Promise<PlatformResponse<Entity>> => {
      return this._request("read", `/entities/${id}`, {});
    },
  };

  // =========================================================================
  // IDENTITY & AUTH
  // =========================================================================

  users = {
    me: (): Promise<PlatformResponse<{ id: string; email: string; name: string }>> => {
      return this._request("read", "/auth/me", {});
    },
    tenant: (): Promise<PlatformResponse<{ id: string; name: string; role: string }>> => {
      return this._request("read", "/auth/tenant", {});
    },
  };

  // =========================================================================
  // ENTITY360: Joins entity + memory + signals + capabilities
  // =========================================================================

  async entity360(id: EntityRef): Promise<PlatformResponse<EntityBundle>> {
    return this._request("read", `/entity360/${id}`, {});
  }

  // =========================================================================
  // CAPABILITY DISCOVERY & EXECUTION
  // =========================================================================

  capabilities = {
    list: (): Promise<PlatformResponse<Capability[]>> => {
      return this._request("read", "/capabilities", {});
    },
    describe: (id: CapabilityId): Promise<PlatformResponse<Capability>> => {
      return this._request("read", `/capabilities/${id}`, {});
    },
  };

  async capability<T = unknown>(
    id: CapabilityId,
    args: Record<string, unknown>
  ): Promise<PlatformResponse<T>> {
    return this._request("execute", `/capabilities/${id}`, { args });
  }

  // =========================================================================
  // MEMORY & KNOWLEDGE
  // =========================================================================

  memory = {
    write: (
      scope: MemoryScope,
      content: unknown,
      entity?: EntityRef
    ): Promise<PlatformResponse<MemoryRef>> => {
      return this._request("write", "/memory", { scope, content, entity });
    },
    read: (ref: MemoryRef): Promise<PlatformResponse<Memory>> => {
      return this._request("read", `/memory/${ref}`, {});
    },
    search: (query: SearchQuery): Promise<PlatformResponse<MemorySearchResult>> => {
      return this._request("search", "/memory/search", query);
    },
  };

  knowledge = {
    search: (q: string, topK?: number): Promise<PlatformResponse<any[]>> => {
      return this._request("search", "/knowledge/search", { q, topK });
    },
  };

  // =========================================================================
  // PROPOSALS & APPROVALS
  // =========================================================================

  proposals = {
    list: (filters?: ListOptions): Promise<PlatformResponse<Proposal[]>> => {
      return this._request("read", "/proposals", { filters });
    },
    get: (id: ProposalId): Promise<PlatformResponse<Proposal>> => {
      return this._request("read", `/proposals/${id}`, {});
    },
    create: (
      capability: CapabilityId,
      args: Record<string, unknown>,
      rationale: string
    ): Promise<PlatformResponse<Proposal>> => {
      return this._request("write", "/proposals", { capability, args, rationale });
    },
    approve: (id: ProposalId, reason?: string): Promise<PlatformResponse<Approval>> => {
      return this._request("write", `/proposals/${id}/approve`, { reason });
    },
    deny: (id: ProposalId, reason: string): Promise<PlatformResponse<Approval>> => {
      return this._request("write", `/proposals/${id}/deny`, { reason });
    },
    execute: (id: ProposalId): Promise<PlatformResponse<any>> => {
      return this._request("execute", `/proposals/${id}/execute`, {});
    },
  };

  governance = {
    policy: (capabilityId: CapabilityId): Promise<PlatformResponse<any>> => {
      return this._request("read", `/governance/capabilities/${capabilityId}/policy`, {});
    },
  };

  // =========================================================================
  // PROVIDER ACTIONS & TOOLS
  // =========================================================================

  async tool(id: ToolRef, args: Record<string, unknown>): Promise<PlatformResponse<any>> {
    return this._request("execute", `/tools/${id}`, { args });
  }

  async provider(
    id: ProviderRef,
    args: Record<string, unknown>,
    idempotencyKey?: string
  ): Promise<PlatformResponse<any>> {
    return this._request("write", `/providers/${id}`, { args, idempotencyKey });
  }

  workflow = {
    start: (
      ref: WorkflowRef,
      args: Record<string, unknown>
    ): Promise<PlatformResponse<WorkflowHandle>> => {
      return this._request("execute", `/workflows/${ref}/start`, { args });
    },
    status: (handle: string): Promise<PlatformResponse<WorkflowHandle>> => {
      return this._request("read", `/workflows/${handle}/status`, {});
    },
  };

  // =========================================================================
  // NOTIFICATIONS & SIGNALS
  // =========================================================================

  notifications = {
    subscribe: (topic: string, handler: (payload: any) => void): (() => void) => {
      // WebSocket subscription pattern
      return () => {
        /* unsubscribe */
      };
    },
    publish: async (topic: string, payload: any): Promise<void> => {
      await this._request("write", `/notifications/${topic}`, { payload });
    },
  };

  signals = {
    observe: async function* (pattern: string): AsyncIterable<Signal> {
      // Streaming signal observable
      yield {
        type: pattern,
        payload: {},
        timestamp: Date.now(),
      };
    },
  };

  // =========================================================================
  // STRATEGY & ANALYTICS
  // =========================================================================

  strategy = {
    summary: (period: string): Promise<PlatformResponse<ExecSummary>> => {
      return this._request("read", "/capabilities/strategy-summary", { period });
    },
  };

  workbench = {
    lens: (lens: WorkbenchLens): Promise<PlatformResponse<any>> => {
      return this._request("read", `/workbench/lens/${lens}`, {});
    },
  };

  analytics = {
    run: (query: AnalyticsQuery): Promise<PlatformResponse<AnalyticsResult>> => {
      return this._request("read", "/analytics", { query });
    },
  };

  // =========================================================================
  // PRIVATE: Request envelope
  // =========================================================================

  private async _request(
    op: "read" | "write" | "execute" | "search" | "subscribe",
    path: string,
    payload: unknown
  ): Promise<PlatformResponse<any>> {
    // This will be replaced by actual HTTP/WebSocket implementation
    // For now, this is the interface contract

    const request = {
      id: `req-${Date.now()}-${Math.random()}`,
      op,
      payload,
      actor: {
        type: "human" as const,
        id: "user-123",
      },
      tenant: this.tenant,
      context: {},
      trace: {
        traceId: `trace-${Date.now()}`,
        spanId: `span-${Date.now()}`,
        timestamp: Date.now(),
      },
    };

    // TODO: Implement actual fetch/axios call
    // const response = await fetch(`${this.baseUrl}${path}`, {
    //   method: path.includes('list') ? 'GET' : 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${this.identity}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify(request),
    //   signal: AbortSignal.timeout(this.timeout),
    // })

    return {
      requestId: request.id,
      status: "ok",
      result: null,
    };
  }
}

/**
 * Factory function for creating the SDK client
 */
export function createIntegrateWise(options: IntegrateWiseClientOptions): IntegrateWise {
  return new IntegrateWise(options);
}

export default IntegrateWise;
