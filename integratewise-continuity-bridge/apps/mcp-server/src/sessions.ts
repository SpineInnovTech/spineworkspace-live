export interface McpSession {
  sessionId: string;
  tenantId: string;
  createdAt: string;
}

export class SessionStore {
  constructor(private kv: KVNamespace) {}
  
  async createSession(sessionId: string, tenantId: string): Promise<void> {
    await this.kv.put(`session:${sessionId}`, JSON.stringify({ sessionId, tenantId, createdAt: new Date().toISOString() }), { expirationTtl: 3600 });
  }

  async getSession(sessionId: string): Promise<McpSession | null> {
    const raw = await this.kv.get(`session:${sessionId}`);
    return raw ? JSON.parse(raw) : null;
  }
}
