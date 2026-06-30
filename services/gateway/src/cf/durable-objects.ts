/**
 * Cloudflare Durable Objects
 * 
 * Stateful services at edge that reduce API calls by:
 * - Maintaining persistent state (no round trips to DB)
 * - Caching service responses locally
 * - Rate limiting per-tenant without external calls
 * - Orchestrating proposals without external coordination
 */

import { z } from 'zod'

// ============================================================================
// GATEWAY STATE: Tracks active connections, rate limits, metrics
// ============================================================================

export class GatewayState {
  state: DurableObjectState
  env: any
  lastHeartbeat: number = 0

  constructor(state: DurableObjectState, env: any) {
    this.state = state
    this.env = env
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    const path = url.pathname

    if (path === '/state') {
      return new Response(JSON.stringify(await this.getState()), {
        headers: { 'Content-Type': 'application/json' }
      })
    }

    if (path === '/metrics') {
      return new Response(JSON.stringify(await this.getMetrics()), {
        headers: { 'Content-Type': 'application/json' }
      })
    }

    if (path === '/heartbeat' && request.method === 'POST') {
      this.lastHeartbeat = Date.now()
      return new Response(JSON.stringify({ success: true }))
    }

    if (path === '/rate-limit' && request.method === 'GET') {
      const tenant = url.searchParams.get('tenant') || 'default'
      const allowed = await this.checkRateLimit(tenant)
      return new Response(JSON.stringify({ allowed }), {
        status: allowed ? 200 : 429
      })
    }

    return new Response('Not found', { status: 404 })
  }

  async getState() {
    const stored = (await this.state.storage?.get('gateway_state')) || {
      activeConnections: 0,
      requestsPerMin: 0,
      tenants: {}
    }
    return stored
  }

  async getMetrics() {
    const stored = (await this.state.storage?.get('metrics')) || {
      totalRequests: 0,
      errors: 0,
      avgLatencyMs: 0,
      cacheHitRate: 0
    }
    return stored
  }

  async recordRequest(latency: number, success: boolean, tenant: string = 'default') {
    const metrics = await this.getMetrics()
    metrics.totalRequests += 1
    if (!success) metrics.errors += 1
    metrics.avgLatencyMs = (metrics.avgLatencyMs + latency) / 2

    await this.state.storage?.put('metrics', metrics)
  }

  async checkRateLimit(tenant: string): Promise<boolean> {
    const key = `rate_limit:${tenant}`
    let bucket = (await this.state.storage?.get(key)) || { count: 0, resetAt: Date.now() + 60000 }

    const now = Date.now()
    if (now > bucket.resetAt) {
      bucket = { count: 0, resetAt: now + 60000 }
    }

    bucket.count += 1
    const allowed = bucket.count <= 1000 // 1000 req/min per tenant

    await this.state.storage?.put(key, bucket)
    return allowed
  }
}

// ============================================================================
// AUTH SESSION STORE: JWT session cache (eliminates DB lookups via DO)
// ============================================================================

const SessionSchema = z.object({
  token: z.string(),
  userId: z.string(),
  email: z.string(),
  tenantId: z.string(),
  role: z.string().optional(),
  scope: z.array(z.string()).optional(),
  expiresAt: z.number(),
  createdAt: z.number(),
})

type Session = z.infer<typeof SessionSchema>

export class AuthSessionStore {
  state: DurableObjectState
  env: any

  constructor(state: DurableObjectState, env: any) {
    this.state = state
    this.env = env
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    
    if (request.method === 'GET') {
      const token = url.searchParams.get('token')
      if (!token) return new Response(JSON.stringify({ error: 'Missing token' }), { status: 400 })
      
      const session = await this.getSession(token)
      if (!session) return new Response(JSON.stringify({ error: 'Invalid token' }), { status: 401 })
      
      return new Response(JSON.stringify(session), {
        headers: { 'Content-Type': 'application/json' }
      })
    }

    if (request.method === 'POST') {
      const body = await request.json() as any
      await this.createSession(body)
      return new Response(JSON.stringify({ success: true }))
    }

    if (request.method === 'DELETE') {
      const token = url.searchParams.get('token')
      if (token) await this.state.storage?.delete(`session:${token}`)
      return new Response(JSON.stringify({ success: true }))
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 })
  }

  async getSession(token: string): Promise<Session | null> {
    const session = await this.state.storage?.get(`session:${token}`)
    if (!session) return null
    
    // Check expiration
    if (session.expiresAt < Date.now()) {
      await this.state.storage?.delete(`session:${token}`)
      return null
    }
    
    return session as Session
  }

  async createSession(data: Partial<Session>) {
    const token = data.token || `sess_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`
    const session: Session = {
      token,
      userId: data.userId || '',
      email: data.email || '',
      tenantId: data.tenantId || 'default',
      role: data.role || 'member',
      scope: data.scope || ['read:all'],
      createdAt: Date.now(),
      expiresAt: data.expiresAt || Date.now() + 86400000, // 24 hours
    }
    
    await this.state.storage?.put(`session:${token}`, session, {
      expirationTtl: 86400
    })
    
    return session
  }
}

// ============================================================================
// MEMORY STORE: Adaptive memory with decay/links/promotion (local to tenant)
// ============================================================================

export class MemoryStore {
  state: DurableObjectState
  env: any

  constructor(state: DurableObjectState, env: any) {
    this.state = state
    this.env = env
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)

    if (request.method === 'GET') {
      const scope = url.searchParams.get('scope') || 'global'
      const limit = parseInt(url.searchParams.get('limit') || '10')
      const memories = await this.queryMemories(scope, limit)
      return new Response(JSON.stringify({ items: memories, total: memories.length }), {
        headers: { 'Content-Type': 'application/json' }
      })
    }

    if (request.method === 'POST') {
      const memory = await request.json()
      const id = await this.saveMemory(memory)
      return new Response(JSON.stringify({ id, ...memory, createdAt: Date.now() }), { 
        headers: { 'Content-Type': 'application/json' },
        status: 201 
      })
    }

    if (request.method === 'DELETE') {
      const id = url.searchParams.get('id')
      if (id) await this.deleteMemory(id)
      return new Response(JSON.stringify({ success: true }))
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 })
  }

  async queryMemories(scope: string, limit: number = 10) {
    const list = await this.state.storage?.list({ prefix: `mem:${scope}:` })
    const items = []

    for (const [key] of list?.entries() || []) {
      const item = await this.state.storage?.get(key)
      if (!item) continue

      // Decay: older items weighted lower (1-week half-life)
      const ageSeconds = (Date.now() - item.createdAt) / 1000
      const decayFactor = Math.exp(-ageSeconds / 604800)

      // Promotion: frequently accessed items boosted
      const accessBoost = Math.log(item.accessCount + 1)

      // Combined relevance score
      const relevanceScore = accessBoost * decayFactor

      items.push({
        ...item,
        relevanceScore
      })
    }

    return items
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, limit)
  }

  async saveMemory(memory: any) {
    const id = `mem_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`
    const key = `mem:${memory.scope || 'global'}:${id}`

    const stored = {
      ...memory,
      id,
      createdAt: Date.now(),
      accessCount: 0,
      links: memory.links || [],
      tags: memory.tags || []
    }

    await this.state.storage?.put(key, stored, {
      expirationTtl: 2592000 // 30 days
    })

    return id
  }

  async deleteMemory(id: string) {
    const list = await this.state.storage?.list({ prefix: 'mem:' })
    for (const [key] of list?.entries() || []) {
      if (key.includes(id)) {
        await this.state.storage?.delete(key)
      }
    }
  }
}

// ============================================================================
// PROPOSAL ORCHESTRATOR: Manage proposals without external service calls
// ============================================================================

export class ProposalOrchestrator {
  state: DurableObjectState
  env: any

  constructor(state: DurableObjectState, env: any) {
    this.state = state
    this.env = env
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)

    if (request.method === 'POST' && url.pathname === '/create') {
      const proposal = await request.json()
      const id = await this.createProposal(proposal)
      return new Response(JSON.stringify({ id, ...proposal, status: 'pending' }), { status: 201 })
    }

    if (request.method === 'POST' && url.pathname === '/approve') {
      const { proposalId, approver } = await request.json()
      const result = await this.approveProposal(proposalId, approver)
      return new Response(JSON.stringify(result))
    }

    if (request.method === 'POST' && url.pathname === '/reject') {
      const { proposalId, rejector } = await request.json()
      const result = await this.rejectProposal(proposalId, rejector)
      return new Response(JSON.stringify(result))
    }

    if (request.method === 'GET') {
      const proposalId = url.searchParams.get('id')
      const proposal = await this.getProposal(proposalId)
      return new Response(JSON.stringify(proposal), {
        status: proposal ? 200 : 404
      })
    }

    return new Response('Method not allowed', { status: 405 })
  }

  async createProposal(proposal: any) {
    const id = `prop_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const key = `proposal:${id}`

    await this.state.storage?.put(key, {
      ...proposal,
      id,
      status: 'pending',
      createdAt: Date.now(),
      approvals: [],
      rejections: []
    })

    return id
  }

  async approveProposal(proposalId: string, approver: string) {
    const key = `proposal:${proposalId}`
    const proposal = await this.state.storage?.get(key)

    if (!proposal) return { error: 'Not found', status: 404 }

    proposal.approvals.push({ approver, approvedAt: Date.now() })

    // Check if approved (majority rule or unanimous)
    if (proposal.approvals.length >= proposal.requiredApprovals) {
      proposal.status = 'approved'
      proposal.executedAt = Date.now()
    }

    await this.state.storage?.put(key, proposal)
    return proposal
  }

  async rejectProposal(proposalId: string, rejector: string) {
    const key = `proposal:${proposalId}`
    const proposal = await this.state.storage?.get(key)

    if (!proposal) return { error: 'Not found', status: 404 }

    proposal.rejections.push({ rejector, rejectedAt: Date.now() })
    proposal.status = 'rejected'

    await this.state.storage?.put(key, proposal)
    return proposal
  }

  async getProposal(proposalId: string) {
    const key = `proposal:${proposalId}`
    return await this.state.storage?.get(key)
  }
}
