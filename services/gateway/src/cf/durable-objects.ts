/**
 * Cloudflare Durable Objects
 * 
 * Stateful services that reduce API calls by maintaining state at the edge.
 * Replaces distributed service calls with local object state.
 */

// ============================================================================
// GATEWAY STATE: Tracks active connections, rate limits, metrics
// ============================================================================

export class GatewayState {
  state: DurableObjectState
  env: any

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

    return new Response('Not found', { status: 404 })
  }

  async getState() {
    const stored = await this.state.storage?.get('gateway_state')
    return stored || { activeConnections: 0, requestsPerMin: 0 }
  }

  async getMetrics() {
    const stored = await this.state.storage?.get('metrics')
    return stored || { totalRequests: 0, errors: 0, latencyMs: 0 }
  }

  async recordRequest(latency: number, success: boolean) {
    const metrics = await this.getMetrics()
    metrics.totalRequests += 1
    if (!success) metrics.errors += 1
    metrics.latencyMs = (metrics.latencyMs + latency) / 2
    await this.state.storage?.put('metrics', metrics)
  }
}

// ============================================================================
// AUTH SESSION STORE: Maintains JWT session cache (no DB calls)
// ============================================================================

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
      if (!token) return new Response('Missing token', { status: 400 })
      
      const session = await this.getSession(token)
      return new Response(JSON.stringify(session), {
        headers: { 'Content-Type': 'application/json' },
        status: session ? 200 : 404
      })
    }

    if (request.method === 'POST') {
      const { token, userId, tenantId, expiresIn } = await request.json()
      await this.setSession(token, { userId, tenantId, expiresAt: Date.now() + expiresIn })
      return new Response(JSON.stringify({ success: true }))
    }

    if (request.method === 'DELETE') {
      const token = url.searchParams.get('token')
      if (token) await this.state.storage?.delete(token)
      return new Response(JSON.stringify({ success: true }))
    }

    return new Response('Method not allowed', { status: 405 })
  }

  async getSession(token: string) {
    const session = await this.state.storage?.get(`session:${token}`)
    if (session && session.expiresAt > Date.now()) {
      return session
    }
    await this.state.storage?.delete(`session:${token}`)
    return null
  }

  async setSession(token: string, data: any) {
    await this.state.storage?.put(`session:${token}`, data, { expirationTtl: 86400 })
  }
}

// ============================================================================
// MEMORY STORE: Adaptive memory with decay/links/promotion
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
      const scope = url.searchParams.get('scope')
      const memories = await this.queryMemories(scope || 'global')
      return new Response(JSON.stringify(memories), {
        headers: { 'Content-Type': 'application/json' }
      })
    }

    if (request.method === 'POST') {
      const memory = await request.json()
      const id = await this.saveMemory(memory)
      return new Response(JSON.stringify({ id, ...memory }), { status: 201 })
    }

    if (request.method === 'DELETE') {
      const id = url.searchParams.get('id')
      if (id) await this.deleteMemory(id)
      return new Response(JSON.stringify({ success: true }))
    }

    return new Response('Method not allowed', { status: 405 })
  }

  async queryMemories(scope: string) {
    const memories = await this.state.storage?.list({ prefix: `memory:${scope}:` })
    const items = []

    for (const [key, value] of memories?.entries() || []) {
      const item = await this.state.storage?.get(key)
      // Apply decay: older items weighted lower
      const ageSeconds = (Date.now() - item.createdAt) / 1000
      const decayFactor = Math.exp(-ageSeconds / 604800) // 1 week half-life
      
      items.push({
        ...item,
        relevanceScore: (item.accessCount || 0) * decayFactor
      })
    }

    return items.sort((a, b) => b.relevanceScore - a.relevanceScore)
  }

  async saveMemory(memory: any) {
    const id = `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const key = `memory:${memory.scope || 'global'}:${id}`
    
    await this.state.storage?.put(key, {
      ...memory,
      id,
      createdAt: Date.now(),
      accessCount: 0
    })

    return id
  }

  async deleteMemory(id: string) {
    const memories = await this.state.storage?.list({ prefix: 'memory:' })
    for (const [key] of memories?.entries() || []) {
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
