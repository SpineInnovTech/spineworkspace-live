/**
 * MCP Pool Client
 * Frontend gateway to IW-Spine-Network MCP server
 *
 * This client abstracts communication with the platform's MCP Pool,
 * which exposes Spine-native tool verbs (spine.query, memory.read, etc.)
 * instead of raw per-vendor API tools.
 *
 * Architecture:
 * Frontend (workbenches) → SpineNetworkClient → MCP Pool Server → Gateway → Platform Services
 *
 * The MCP Pool client NEVER touches Spine directly. All reads/writes route through
 * the platform's Integration Manager and Configuration Manager for governance.
 */

import type { SpineEntity } from "@/lib/types/spine";

/**
 * Request/Response types for MCP Pool tools
 */

export interface SpineQueryRequest {
  entity: string;
  filters?: Record<string, any>;
  search?: string;
  limit?: number;
  offset?: number;
  sort?: { field: string; order: "asc" | "desc" };
}

export interface SpineQueryResponse {
  entities: SpineEntity[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

export interface SpineSearchRequest {
  query: string;
  entityTypes?: string[];
  limit?: number;
}

export interface SpineSearchResponse {
  results: Array<{
    entity: SpineEntity;
    score: number;
    highlights?: string[];
  }>;
}

export interface MemoryReadRequest {
  scope: "user" | "team" | "org";
  scopeId?: string;
  category?: string;
}

export interface MemoryReadResponse {
  memory: {
    scope: string;
    scopeId: string;
    entries: Array<{
      id: string;
      key: string;
      value: any;
      category?: string;
      timestamp: string;
      source?: string;
    }>;
  };
}

export interface MemoryProposeRequest {
  scope: "user" | "team" | "org";
  scopeId?: string;
  category: string;
  data: Record<string, any>;
  reasoning?: string;
  confidence?: number;
}

export interface MemoryProposeResponse {
  proposal: {
    id: string;
    status: "pending" | "approved" | "rejected";
    governance?: {
      confidenceScore: number;
      requiresHITL: boolean;
      approvalThreshold: number;
    };
  };
}

export interface InboxListRequest {
  status?: "unread" | "read" | "all";
  source?: string[];
  urgency?: "urgent" | "high" | "normal" | "low";
  limit?: number;
  offset?: number;
}

export interface InboxListResponse {
  /** Source failures must remain visible even when other sources returned items. */
  unavailableSources?: Array<"email" | "signals">;
  items: Array<{
    id: string;
    source: string;
    sender: string;
    subject: string;
    preview: string;
    timestamp: string;
    urgency: string;
    linkedEntities: Array<{ id: string; type: string; name: string }>;
    governance_prepare?: unknown;
  }>;
  total: number;
}

export interface ConnectorsStatusResponse {
  connectors: Array<{
    id: string;
    provider: string;
    status: "connected" | "disconnected" | "error";
    lastSyncTime?: string;
    nextSyncTime?: string;
    syncStatus?: "idle" | "syncing" | "error";
    dataPointsAvailable?: number;
  }>;
}

export interface EntityGetRequest {
  entityType: string;
  entityId: string;
}

export interface EntityGetResponse {
  entity: SpineEntity;
  relationships?: Array<{
    targetId: string;
    targetType: string;
    relationshipType: string;
  }>;
  timeline?: Array<{
    action: string;
    timestamp: string;
    changedBy: string;
  }>;
}

export interface EmailSendRequest {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  body: string;
  replyToMessageId?: string;
  linkedEntityIds?: string[];
}

export interface EmailSendResponse {
  messageId: string;
  status: "sent" | "queued" | "failed";
  timestamp: string;
}

export interface RecordUpdateRequest {
  entityType: string;
  entityId: string;
  fields: Record<string, unknown>;
  reasoning?: string;
}

export interface RecordUpdateResponse {
  entity: SpineEntity;
  changelog: Array<{
    field: string;
    oldValue: unknown;
    newValue: unknown;
  }>;
  governanceStatus: "approved" | "pending_review" | "rejected";
}

export interface RecordCreateRequest {
  entityType: string;
  fields: Record<string, unknown>;
  linkedEntities?: Array<{ id: string; type: string; relationshipType: string }>;
}

export interface RecordCreateResponse {
  entity: SpineEntity;
  governanceStatus: "approved" | "pending_review";
}

export interface RecordDeleteRequest {
  entityType: string;
  entityId: string;
  reasoning: string;
}

export interface RecordDeleteResponse {
  success: boolean;
  governanceStatus: "approved" | "pending_review" | "rejected";
}

export interface TaskUpdateRequest {
  taskId: string;
  status?: "todo" | "in-progress" | "done";
  priority?: "low" | "medium" | "high" | "urgent";
  assignedTo?: string;
  dueDate?: string;
  title?: string;
  description?: string;
}

export interface TaskUpdateResponse {
  task: SpineEntity;
  changelog: Array<{ field: string; oldValue: unknown; newValue: unknown }>;
}

export interface ApprovalRespondRequest {
  approvalId: string;
  decision: "approve" | "reject" | "defer";
  comment?: string;
}

export interface ApprovalRespondResponse {
  approvalId: string;
  status: "approved" | "rejected" | "deferred";
  nextApprovers?: string[];
}

export interface EntityLinkRequest {
  sourceId: string;
  sourceType: string;
  targetId: string;
  targetType: string;
  relationshipType: string;
}

export interface EntityLinkResponse {
  relationshipId: string;
  status: "created" | "already_exists";
}

export interface NotificationListRequest {
  status?: "unread" | "read" | "all";
  limit?: number;
  offset?: number;
}

export interface NotificationListResponse {
  notifications: Array<{
    id: string;
    type: "info" | "warning" | "success" | "error" | "action_required";
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
    actionUrl?: string;
    linkedEntity?: { id: string; type: string; name: string };
  }>;
  total: number;
  unreadCount: number;
}

export interface NotificationMarkReadRequest {
  notificationIds: string[];
}

export interface NotificationMarkReadResponse {
  updated: number;
}

/**
 * Error thrown when an MCP Pool tool call fails with an HTTP status.
 * `status` lets workbenches distinguish denials (401/403) from outages
 * instead of parsing the message.
 */
export class SpineNetworkError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "SpineNetworkError";
    this.status = status;
  }
}

/**
 * SpineNetworkClient - Main client class
 */
export class SpineNetworkClient {
  private mpcUrl: string;
  private tenantId: string;
  private userId?: string;
  private sessionToken?: string;

  constructor(config: {
    mpcUrl?: string;
    tenantId: string;
    userId?: string;
    sessionToken?: string;
  }) {
    this.mpcUrl = config.mpcUrl || "https://mcp.spineworkspace.com";
    this.tenantId = config.tenantId;
    this.userId = config.userId;
    this.sessionToken = config.sessionToken;
  }

  /**
   * Internal fetch helper - routes all requests through the MCP Pool
   */
  private async callTool<TReq, TRes>(toolName: string, request: TReq): Promise<TRes> {
    if (typeof window !== "undefined") {
      throw new SpineNetworkError(
        "Direct browser MCP /tool/ execution is disabled. Use Gateway workbench capability plans or a session BFF.",
        403
      );
    }
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (this.tenantId) {
      headers["x-tenant-id"] = this.tenantId;
    }
    if (this.userId) {
      headers["x-user-id"] = this.userId;
    }

    if (this.sessionToken) {
      headers["Authorization"] = `Bearer ${this.sessionToken}`;
    }

    try {
      const response = await fetch(`${this.mpcUrl}/tool/${toolName}`, {
        method: "POST",
        headers,
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = (await response.json().catch(() => ({}))) as { message?: string };
        throw new SpineNetworkError(
          error.message || `MCP Pool tool failed: ${toolName} (${response.status})`,
          response.status
        );
      }

      return response.json();
    } catch (error) {
      console.error(`[SpineNetworkClient] Error calling tool ${toolName}:`, error);
      throw error;
    }
  }

  /**
   * spine.query - Fetch entities by type with filtering
   * Routes through Integration Manager to resolve correct data source
   */
  async spineQuery(request: SpineQueryRequest): Promise<SpineQueryResponse> {
    return this.callTool<SpineQueryRequest, SpineQueryResponse>("spine.query", request);
  }

  /**
   * spine.search - Semantic search across all entities
   * Uses Vectorize for embeddings, scores results by relevance
   */
  async spineSearch(request: SpineSearchRequest): Promise<SpineSearchResponse> {
    return this.callTool<SpineSearchRequest, SpineSearchResponse>("spine.search", request);
  }

  /**
   * memory.read - Fetch memory for user/team/org scope
   * Returns context from KV/Durable Objects scoped to the tenant
   */
  async memoryRead(request: MemoryReadRequest): Promise<MemoryReadResponse> {
    return this.callTool<MemoryReadRequest, MemoryReadResponse>("memory.read", request);
  }

  /**
   * memory.propose - Write to memory through governance gate
   * Every write proposal goes through: triage → HITL gate → approval
   */
  async memoryPropose(request: MemoryProposeRequest): Promise<MemoryProposeResponse> {
    return this.callTool<MemoryProposeRequest, MemoryProposeResponse>("memory.propose", request);
  }

  /**
   * inbox.list - Fetch inbox items (email, Slack, signals, approvals)
   * Channels include email, Slack, manual input, and Twin proposals
   */
  async inboxList(request: InboxListRequest): Promise<InboxListResponse> {
    return this.callTool<InboxListRequest, InboxListResponse>("inbox.list", request);
  }

  /**
   * connectors.status - Get status of all connected integrations
   * Shows sync state, data availability, and error status per connector
   */
  async connectorsStatus(): Promise<ConnectorsStatusResponse> {
    return this.callTool<Record<string, unknown>, ConnectorsStatusResponse>("connectors.status", {});
  }

  /**
   * entity.get - Fetch single entity with relationships and timeline
   * Returns full entity data, linked entities, and change history
   */
  async entityGet(request: EntityGetRequest): Promise<EntityGetResponse> {
    return this.callTool<EntityGetRequest, EntityGetResponse>("entity.get", request);
  }

  /**
   * email.send - Send or reply to email through governance
   * Routes through Integration Manager to resolve email provider
   */
  async emailSend(request: EmailSendRequest): Promise<EmailSendResponse> {
    return this.callTool<EmailSendRequest, EmailSendResponse>("email.send", request);
  }

  /**
   * record.update - Update entity fields through governance gate
   * Every field change is validated and audited in Spine timeline
   */
  async recordUpdate(request: RecordUpdateRequest): Promise<RecordUpdateResponse> {
    return this.callTool<RecordUpdateRequest, RecordUpdateResponse>("record.update", request);
  }

  /**
   * record.create - Create new entity through governance gate
   * New entities are validated, linked, and indexed in Spine
   */
  async recordCreate(request: RecordCreateRequest): Promise<RecordCreateResponse> {
    return this.callTool<RecordCreateRequest, RecordCreateResponse>("record.create", request);
  }

  /**
   * record.delete - Soft-delete entity through governance gate
   * Requires reasoning for audit trail; high-value entities need HITL approval
   */
  async recordDelete(request: RecordDeleteRequest): Promise<RecordDeleteResponse> {
    return this.callTool<RecordDeleteRequest, RecordDeleteResponse>("record.delete", request);
  }

  /**
   * task.update - Update task status, priority, assignment
   * Quick-action verb that wraps record.update with task-specific validation
   */
  async taskUpdate(request: TaskUpdateRequest): Promise<TaskUpdateResponse> {
    return this.callTool<TaskUpdateRequest, TaskUpdateResponse>("task.update", request);
  }

  /**
   * approval.respond - Approve, reject, or defer a governance item
   * Routes through governance scorer for multi-level approval chains
   */
  async approvalRespond(request: ApprovalRespondRequest): Promise<ApprovalRespondResponse> {
    return this.callTool<ApprovalRespondRequest, ApprovalRespondResponse>(
      "approval.respond",
      request
    );
  }

  /**
   * entity.link - Create relationship between two entities
   * Validates relationship types against Spine schema
   */
  async entityLink(request: EntityLinkRequest): Promise<EntityLinkResponse> {
    return this.callTool<EntityLinkRequest, EntityLinkResponse>("entity.link", request);
  }

  /**
   * notifications.list - Fetch user notifications
   */
  async notificationsList(request: NotificationListRequest): Promise<NotificationListResponse> {
    return this.callTool<NotificationListRequest, NotificationListResponse>(
      "notifications.list",
      request
    );
  }

  /**
   * notifications.markRead - Mark notifications as read
   */
  async notificationsMarkRead(
    request: NotificationMarkReadRequest
  ): Promise<NotificationMarkReadResponse> {
    return this.callTool<NotificationMarkReadRequest, NotificationMarkReadResponse>(
      "notifications.markRead",
      request
    );
  }
}

/**
 * Singleton instance and factory
 */
let clientInstance: SpineNetworkClient | null = null;

export function createSpineNetworkClient(config: {
  mpcUrl?: string;
  tenantId: string;
  userId?: string;
  sessionToken?: string;
}): SpineNetworkClient {
  clientInstance = new SpineNetworkClient(config);
  return clientInstance;
}

export function getSpineNetworkClient(): SpineNetworkClient {
  if (!clientInstance) {
    throw new Error("SpineNetworkClient not initialized. Call createSpineNetworkClient() first.");
  }
  return clientInstance;
}

export function resetSpineNetworkClient(): void {
  clientInstance = null;
}
