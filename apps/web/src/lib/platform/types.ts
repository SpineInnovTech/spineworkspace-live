export interface Session {
  readonly id: string;
  readonly accessToken: string;
  readonly expiresAt: string;
  readonly user: {
    readonly id: string;
    readonly email: string;
    readonly name: string;
    readonly provider?: string;
  };
}

export interface Entity {
  readonly id: string;
  readonly type: string;
  readonly name: string;
  readonly status: string;
  readonly updatedAt: string;
}

export interface EntityQuery {
  readonly types?: readonly string[];
  readonly query?: string;
  readonly limit?: number;
  readonly cursor?: string;
}

export interface EntityResult {
  readonly items: readonly Entity[];
  readonly nextCursor?: string;
}

export interface ActivityItem {
  readonly id: string;
  readonly entityId: string;
  readonly body: string;
  readonly createdAt: string;
}

export interface SignalItem {
  readonly id: string;
  readonly entityId: string;
  readonly kind: string;
  readonly value: number;
  readonly createdAt: string;
}

export interface Entity360 {
  readonly entity: Entity;
  readonly activities: readonly ActivityItem[];
  readonly signals: readonly SignalItem[];
  readonly memories: readonly MemoryItem[];
}

export interface MemoryItem {
  readonly id: string;
  readonly entityId?: string;
  readonly kind: string;
  readonly body: string;
  readonly createdAt: string;
}

export interface DocumentItem {
  readonly id: string;
  readonly name: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly url: string;
  readonly createdAt: string;
}

export interface SessionItem {
  readonly id: string;
  readonly entityId?: string;
  readonly title: string;
  readonly startedAt: string;
  readonly endedAt?: string;
}

export interface ChatParams {
  readonly message: string;
  readonly sessionId?: string;
  readonly context?: readonly string[];
}

export interface Handoff {
  readonly id: string;
  readonly fromUserId: string;
  readonly toUserId: string;
  readonly reason: string;
  readonly status: string;
  readonly createdAt: string;
}

export interface StorageItem {
  readonly id: string;
  readonly name: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly url: string;
}

export interface StorageResult {
  readonly item: StorageItem;
}

export interface MutationResult {
  readonly success: boolean;
  readonly id: string;
  readonly updatedAt: string;
}

export interface RequestResult<T = unknown> {
  readonly data: T;
  readonly provenance: {
    readonly route: string;
    readonly baseUrl: string;
    readonly service: string;
    readonly transport: string;
    readonly requestedAt: string;
  };
}

export interface Proposal {
  readonly id: string;
  readonly entityId: string;
  readonly kind: string;
  readonly status: string;
  readonly payload: Record<string, unknown>;
  readonly createdAt: string;
}

export interface RouterAdapter {
  resolve(capability: string): { capability: string; service: string; path: string; transport: string; method?: string } | undefined;
}

export interface ConfigAdapter {
  resolveBaseUrl(service: string): string;
}

export interface TransportAdapter {
  request<T = unknown>(options: { capability: string; method?: string; body?: unknown; signal?: AbortSignal }): Promise<RequestResult<T>>;
  stream?(options: { capability: string; body?: unknown; signal?: AbortSignal; onToken: (token: string) => void; onComplete: (final: string) => void; onError: (error: Error) => void; }): Promise<void>;
}

export interface TenantAdapter {
  resolveTenant(raw?: string | null): Promise<{ canonicalTenantId: string; rawValue: string; resolved: boolean }>;
  tenantId(): Promise<string>;
}

export interface AuthAdapter {
  getSession(): Promise<{ id: string; accessToken: string; email?: string } | null>;
  signIn(): Promise<void>;
  signInWithProvider(provider: string): Promise<void>;
  signOut(): Promise<void>;
}

export interface SpineAdapter {
  getEntities(query: EntityQuery): Promise<EntityResult>;
  getEntity360(id: string): Promise<Entity360>;
  subscribe(callback: (entity: Entity) => void): () => void;
}

export interface AiAdapter {
  streamChat(params: ChatParams, callbacks: { onToken: (token: string) => void; onComplete: (final: string) => void; onError: (error: Error) => void; }): Promise<void>;
  generateHandoff(params: { entityId?: string; reason?: string }): Promise<Handoff>;
  listHandoffs(): Promise<readonly Handoff[]>;
}

export interface KnowledgeAdapter {
  search(query: string): Promise<readonly MemoryItem[]>;
  documents(query: string): Promise<readonly DocumentItem[]>;
  sessions(query: string): Promise<readonly SessionItem[]>;
  saveMemory(item: { entityId?: string; kind: string; body: string }): Promise<MemoryItem>;
}

export interface StorageAdapter {
  upload(file: File, metadata?: Record<string, string>): Promise<StorageResult>;
  list(query?: { prefix?: string; limit?: number }): Promise<readonly StorageItem[]>;
  remove(id: string): Promise<MutationResult>;
}

export interface GovernanceAdapter {
  proposals(): Promise<readonly Proposal[]>;
  approve(proposalId: string): Promise<MutationResult>;
  reject(proposalId: string): Promise<MutationResult>;
  actionsStream(callbacks: { onAction: (action: Record<string, unknown>) => void; onError: (error: Error) => void; }): () => void;
}

export interface RealtimeAdapter {
  subscribe(channel: string, callbacks: { onInsert: (payload: Record<string, unknown>) => void; onUpdate: (payload: Record<string, unknown>) => void; onDelete: (payload: Record<string, unknown>) => void; onError: (error: Error) => void; }): () => void;
}

export interface PlatformClient {
  auth: AuthAdapter;
  spine: SpineAdapter;
  ai: AiAdapter;
  knowledge: KnowledgeAdapter;
  storage: StorageAdapter;
  governance: GovernanceAdapter;
  realtime: RealtimeAdapter;
  router: RouterAdapter;
  config: ConfigAdapter;
  transport: TransportAdapter;
  tenant: TenantAdapter;
}
