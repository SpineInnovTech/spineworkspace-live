/**
 * Memory Governance System
 * 
 * Manages conversational and organizational memory.
 * Features:
 * - Capture: Store conversation context and insights
 * - Triage: Classify by relevance and impact
 * - Promote: Elevate to org-level knowledge
 * - Decay: Fade old or invalidated memories
 */

export type MemoryType =
  | 'conversation'  // Chat history
  | 'insight'       // Data-driven discovery
  | 'decision'      // Business decision
  | 'pattern'       // Recurring pattern
  | 'workflow'      // Process or automation

export type MemoryScope =
  | 'user'          // Personal memory
  | 'team'          // Team-level memory
  | 'organization'  // Organization-wide memory

export interface Memory {
  id: string
  type: MemoryType
  scope: MemoryScope
  title: string
  content: string
  source: {
    type: 'ai_chat' | 'metric' | 'user_input'
    reference_id: string
  }
  created_by: string
  created_at: Date
  updated_at: Date
  expires_at?: Date
  
  // Quality scoring
  confidence: number  // 0-1
  relevance: number   // 0-1
  impact: number      // 0-1 (potential business impact)
  
  // Relationships
  related_memories: string[]  // IDs of related memories
  related_metrics: string[]   // Metric keys this affects
  related_actions: string[]   // Quick actions related to this
  
  // Governance
  verified: boolean
  verification_by?: string
  verification_at?: Date
  tags: string[]
  
  // Metadata for promotion
  promotion_score: number  // Sum of confidence, relevance, impact
  promoted_to_org: boolean
  promoted_at?: Date
}

/**
 * Memory capture and storage
 */
export class MemoryGoverned {
  private memories: Map<string, Memory> = new Map()

  /**
   * Capture a new memory from conversation or insight
   */
  async captureMemory(
    type: MemoryType,
    title: string,
    content: string,
    source: Memory['source'],
    createdBy: string,
    options?: {
      confidence?: number
      relevance?: number
      impact?: number
      tags?: string[]
      expiresAt?: Date
    }
  ): Promise<Memory> {
    const memory: Memory = {
      id: `mem_${Date.now()}`,
      type,
      scope: 'user',
      title,
      content,
      source,
      created_by: createdBy,
      created_at: new Date(),
      updated_at: new Date(),
      expires_at: options?.expiresAt,
      confidence: options?.confidence ?? 0.7,
      relevance: options?.relevance ?? 0.6,
      impact: options?.impact ?? 0.5,
      related_memories: [],
      related_metrics: [],
      related_actions: [],
      verified: false,
      tags: options?.tags ?? [],
      promotion_score: this.calculatePromotionScore({
        confidence: options?.confidence ?? 0.7,
        relevance: options?.relevance ?? 0.6,
        impact: options?.impact ?? 0.5,
      }),
      promoted_to_org: false,
    }

    this.memories.set(memory.id, memory)

    // Auto-promote high-quality insights to organization level
    if (memory.promotion_score > 0.7 && memory.type === 'insight') {
      await this.promoteToOrganization(memory.id)
    }

    console.log('[MemoryGoverned] Captured memory:', memory.id)
    return memory
  }

  /**
   * Retrieve memory by ID
   */
  getMemory(id: string): Memory | undefined {
    return this.memories.get(id)
  }

  /**
   * List memories with filters
   */
  listMemories(filters?: {
    type?: MemoryType
    scope?: MemoryScope
    tags?: string[]
    onlyVerified?: boolean
    minScore?: number
  }): Memory[] {
    return Array.from(this.memories.values()).filter(memory => {
      if (filters?.type && memory.type !== filters.type) return false
      if (filters?.scope && memory.scope !== filters.scope) return false
      if (filters?.tags && !filters.tags.some(tag => memory.tags.includes(tag)))
        return false
      if (filters?.onlyVerified && !memory.verified) return false
      if (filters?.minScore && memory.promotion_score < filters.minScore)
        return false

      // Check if expired
      if (memory.expires_at && new Date() > memory.expires_at) return false

      return true
    })
  }

  /**
   * Triage memory and update scores
   */
  async triageMemory(
    id: string,
    updates: {
      confidence?: number
      relevance?: number
      impact?: number
      verified?: boolean
      tags?: string[]
    }
  ): Promise<Memory | undefined> {
    const memory = this.memories.get(id)
    if (!memory) return undefined

    if (updates.confidence !== undefined) memory.confidence = updates.confidence
    if (updates.relevance !== undefined) memory.relevance = updates.relevance
    if (updates.impact !== undefined) memory.impact = updates.impact
    if (updates.verified !== undefined) memory.verified = updates.verified
    if (updates.tags) memory.tags = updates.tags

    memory.promotion_score = this.calculatePromotionScore({
      confidence: memory.confidence,
      relevance: memory.relevance,
      impact: memory.impact,
    })

    memory.updated_at = new Date()

    console.log('[MemoryGoverned] Triaged memory:', id)
    return memory
  }

  /**
   * Promote memory to organization level
   */
  async promoteToOrganization(id: string): Promise<Memory | undefined> {
    const memory = this.memories.get(id)
    if (!memory) return undefined

    memory.scope = 'organization'
    memory.promoted_to_org = true
    memory.promoted_at = new Date()

    console.log('[MemoryGoverned] Promoted memory to org:', id)
    return memory
  }

  /**
   * Decay memory score over time
   */
  async decayMemories() {
    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    this.memories.forEach(memory => {
      // Decay old memories
      if (memory.created_at < thirtyDaysAgo) {
        const ageInDays = (now.getTime() - memory.created_at.getTime()) /
          (24 * 60 * 60 * 1000)

        // Linear decay: 1% per day after 30 days
        const decayFactor = Math.max(0, 1 - (ageInDays - 30) * 0.01)

        memory.confidence *= decayFactor
        memory.relevance *= decayFactor
        memory.promotion_score = this.calculatePromotionScore({
          confidence: memory.confidence,
          relevance: memory.relevance,
          impact: memory.impact,
        })
      }

      // Remove expired memories
      if (memory.expires_at && now > memory.expires_at) {
        this.memories.delete(memory.id)
        console.log('[MemoryGoverned] Expired memory:', memory.id)
      }
    })
  }

  /**
   * Connect memories that are related
   */
  async linkMemories(memory1Id: string, memory2Id: string) {
    const m1 = this.memories.get(memory1Id)
    const m2 = this.memories.get(memory2Id)

    if (m1 && m2) {
      if (!m1.related_memories.includes(memory2Id)) {
        m1.related_memories.push(memory2Id)
      }
      if (!m2.related_memories.includes(memory1Id)) {
        m2.related_memories.push(memory1Id)
      }

      console.log('[MemoryGoverned] Linked memories:', memory1Id, memory2Id)
    }
  }

  /**
   * Calculate promotion score (weighted average)
   */
  private calculatePromotionScore(scores: {
    confidence: number
    relevance: number
    impact: number
  }): number {
    // Weights: impact is most important (0.5), then confidence and relevance
    return scores.impact * 0.5 + scores.confidence * 0.3 + scores.relevance * 0.2
  }

  /**
   * Get memory summary statistics
   */
  getStats() {
    const all = Array.from(this.memories.values())

    return {
      total: all.length,
      by_type: this.groupBy(all, 'type'),
      by_scope: this.groupBy(all, 'scope'),
      by_verified: all.filter(m => m.verified).length,
      promoted_to_org: all.filter(m => m.promoted_to_org).length,
      avg_promotion_score:
        all.length > 0
          ? all.reduce((sum, m) => sum + m.promotion_score, 0) / all.length
          : 0,
    }
  }

  private groupBy<T extends Record<string, any>>(
    items: T[],
    key: keyof T
  ): Record<string, number> {
    return items.reduce(
      (acc, item) => {
        const group = String(item[key])
        acc[group] = (acc[group] ?? 0) + 1
        return acc
      },
      {} as Record<string, number>
    )
  }
}

/**
 * Global memory instance (singleton)
 */
let memoryInstance: MemoryGoverned | null = null

export function getMemoryGovernance(): MemoryGoverned {
  if (!memoryInstance) {
    memoryInstance = new MemoryGoverned()
  }
  return memoryInstance
}
