export interface RequestOptions {
  readonly capability: string;
  readonly method?: string;
  readonly body?: unknown;
  readonly query?: Readonly<Record<string, unknown>>;
  readonly signal?: AbortSignal;
  readonly skipAuth?: boolean;
  readonly labels?: ReadonlyArray<string>;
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

export interface StreamOptions {
  readonly capability: string;
  readonly body?: unknown;
  readonly signal?: AbortSignal;
  readonly onToken: (token: string) => void;
  readonly onComplete: (final: string) => void;
  readonly onError: (error: Error) => void;
}

export interface TenantContext {
  readonly canonicalTenantId: string;
  readonly rawValue: string;
  readonly resolved: boolean;
}

export interface TenantAdapter {
  resolveTenant(raw?: string | null): Promise<TenantContext>;
  tenantId(): Promise<string>;
}

export interface AuthAdapter {
  getSession(): Promise<{ id: string; accessToken: string; email?: string } | null>;
  signIn(): Promise<void>;
  signInWithProvider(provider: string): Promise<void>;
  signOut(): Promise<void>;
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

export interface SpineAdapter {
  getEntities(query: { types?: readonly string[]; query?: string; limit?: number }): Promise<{ items: readonly { id: string; type: string; name: string; status: string; updatedAt: string }[]; nextCursor?: string }>;
  getEntity360(id: string): Promise<{ entity: { id: string; type: string; name: string; status: string; updatedAt: string }; activities: readonly { id: string; entityId: string; body: string; createdAt: string }[]; signals: readonly { id: string; entityId: string; kind: string; value: number; createdAt: string }[]; memories: readonly { id: string; entityId?: string; kind: string; body: string; createdAt: string }[] }>;
  subscribe(callback: (entity: { id: string; type: string; name: string; status: string }) => void): () => void;
}

export interface AiAdapter {
  streamChat(params: { message: string; sessionId?: string; context?: readonly string[] }, callbacks: { onToken: (token: string) => void; onComplete: (final: string) => void; onError: (error: Error) => void; }): Promise<void>;
  generateHandoff(params: { entityId?: string; reason?: string }): Promise<{ id: string; entityId: string; kind: string; status: string; payload: Record<string, unknown>; createdAt: string }>;
  listHandoffs(): Promise<readonly { id: string; entityId: string; kind: string; status: string; payload: Record<string, unknown>; createdAt: string }[]>;
}

export interface GovernanceAdapter {
  proposals(): Promise<readonly { id: string; entityId: string; kind: string; status: string; payload: Record<string, unknown>; createdAt: string }[]>;
  approve(proposalId: string): Promise<{ success: boolean; id: string; updatedAt: string }>;
  reject(proposalId: string): Promise<{ success: boolean; id: string; updatedAt: string }>;
}

export interface KnowledgeAdapter {
  search(query: string): Promise<readonly { id: string; entityId?: string; kind: string; body: string; createdAt: string }[]>;
  documents(query: string): Promise<readonly { id: string; name: string; mimeType: string; sizeBytes: number; url: string; createdAt: string }[]>;
  sessions(query: string): Promise<readonly { id: string; entityId?: string; title: string; startedAt: string; endedAt?: string }[]>;
}

export interface StorageAdapter {
  upload(file: File, metadata?: Record<string, string>): Promise<{ item: { id: string; name: string; mimeType: string; sizeBytes: number; url: string } }>;
  list(query?: { prefix?: string; limit?: number }): Promise<readonly { id: string; name: string; mimeType: string; sizeBytes: number; url: string }[]>;
  remove(id: string): Promise<{ success: boolean; id: string }>;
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
