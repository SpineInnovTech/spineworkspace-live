# Continuity Layer: Moat Implementation Guide

## The Core Problem

Without a strong continuity layer, each ecosystem app operates in isolation:
- Chat app doesn't know the user's docs preferences
- Docs app doesn't know the user's chat decisions
- Ops app doesn't know the user's approval patterns
- No cross-app intelligence

**Result**: Generic suggestions, missed opportunities, weak moat.

With a strong continuity layer:
- Chat remembers: This user discusses quarterly planning in April
- Docs knows: This user searches for templates before planning season
- Ops learns: This user approves in a specific sequence
- Platform predicts: "Time for planning? Here's your team, timeline, template"

**Result**: Personalized intelligence, strong moat, high switching cost.

---

## What the Continuity Layer Tracks

### 1. User Memory (Accumulated Interactions)

```typescript
interface MemoryEntry {
  id: string;
  user_id: string;
  tenant_id: string;
  
  // Where interaction happened
  source_app: 'chat' | 'docs' | 'ops' | 'platform' | 'custom';
  
  // What happened
  event_type: 'query' | 'decision' | 'approval' | 'discussion' | 'creation';
  event_data: {
    timestamp: Date;
    summary: string;
    entities: string[]; // ['quarterly_planning', 'revenue_forecast']
    outcome: string;
    time_to_resolution: number;
  };
  
  // Context for OODA loop
  context: {
    urgency: 'low' | 'medium' | 'high';
    sentiment: 'positive' | 'negative' | 'neutral';
    confidence: number; // How sure are we about this pattern?
  };
}

// Example: User approves a quarterly plan
const memoryEntry = {
  user_id: 'user_123',
  tenant_id: 'acme',
  source_app: 'platform',
  event_type: 'approval',
  event_data: {
    timestamp: new Date('2024-04-15'),
    summary: 'Approved Q2 2024 plan',
    entities: ['quarterly_planning', 'budget_allocation', 'hiring_plan'],
    outcome: 'approved_with_conditions',
    time_to_resolution: 120, // 2 hours from proposal to approval
  },
  context: {
    urgency: 'high',
    sentiment: 'positive',
    confidence: 0.95,
  },
};
```

### 2. Entity Graph (Cross-Tool Mappings)

```typescript
interface EntityMapping {
  id: string;
  user_id: string;
  tenant_id: string;
  
  // The entity (the "thing" being discussed)
  entity_type: 'account' | 'opportunity' | 'project' | 'person' | 'process';
  entity_name: string; // 'Q2 2024 Planning'
  
  // Where this entity exists in their tools
  tool_mappings: {
    salesforce?: { id: string; url: string };
    slack?: { channel: string; threads: string[] };
    github?: { repo: string; issues: string[] };
    linear?: { team: string; cycles: string[] };
    notion?: { page_id: string; url: string };
  };
  
  // How confident we are about these mappings
  mapping_confidence: number; // 0-1
  mapping_validated_by_user: boolean;
  
  // Relationships to other entities
  related_entities: {
    entity_id: string;
    relationship_type: 'depends_on' | 'blocks' | 'informs' | 'is_part_of';
  }[];
}

// Example: Q2 Planning entity
const entityMapping = {
  entity_type: 'process',
  entity_name: 'Q2 2024 Planning',
  tool_mappings: {
    salesforce: { id: 'opp_q2_2024', url: 'https://...' },
    slack: { channel: '#q2-planning', threads: ['ts_123', 'ts_456'] },
    github: { repo: 'acme/strategy', issues: ['#45', '#46'] },
    linear: { team: 'planning', cycles: ['cycle_q2'] },
  },
  mapping_confidence: 0.98,
  mapping_validated_by_user: true,
  related_entities: [
    { entity_id: 'budget_allocation', relationship_type: 'depends_on' },
    { entity_id: 'hiring_plan', relationship_type: 'depends_on' },
  ],
};
```

### 3. Workflow Patterns (OODA Loop Training)

```typescript
interface WorkflowPattern {
  id: string;
  user_id: string;
  tenant_id: string;
  
  // Pattern type
  pattern_type: 'approval_sequence' | 'escalation' | 'timing' | 'participation';
  
  // The pattern
  pattern_data: {
    steps: {
      step: number;
      action: string;
      typical_duration_minutes: number;
      previous_step?: number;
    }[];
    typical_total_duration_minutes: number;
    typical_participants: string[]; // emails or slack IDs
    typical_time_of_week: 'monday' | 'tuesday' | ... ;
    typical_time_of_month: number; // day of month (0-30)
  };
  
  // How confident we are
  confidence: number; // 0-1, based on historical observations
  observation_count: number; // How many times we've seen this
  last_observed: Date;
}

// Example: User's approval pattern
const approvalPattern = {
  pattern_type: 'approval_sequence',
  pattern_data: {
    steps: [
      { step: 1, action: 'review_proposal', typical_duration_minutes: 30 },
      { step: 2, action: 'discuss_with_team', typical_duration_minutes: 60 },
      { step: 3, action: 'approve_with_conditions', typical_duration_minutes: 15 },
    ],
    typical_total_duration_minutes: 120,
    typical_participants: ['cfo@acme.com', 'vp_sales@acme.com'],
    typical_time_of_week: 'monday',
    typical_time_of_month: 5, // First Monday of month
  },
  confidence: 0.92,
  observation_count: 12,
  last_observed: new Date('2024-04-15'),
};
```

---

## Implementation: Continuity Service

### Schema (D1)

```sql
-- Memory entries (all interactions)
CREATE TABLE continuity_memory (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  source_app TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_summary TEXT,
  entities TEXT, -- JSON array of entity names
  event_outcome TEXT,
  time_to_resolution_minutes INTEGER,
  urgency TEXT,
  sentiment TEXT,
  confidence REAL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (tenant_id) REFERENCES organizations(id)
);

CREATE INDEX idx_continuity_user_app ON continuity_memory(user_id, source_app);
CREATE INDEX idx_continuity_entities ON continuity_memory(json_extract(entities, '$[0]'));

-- Entity graph (cross-tool mappings)
CREATE TABLE entity_graph (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_name TEXT NOT NULL,
  
  -- Tool mappings (JSON)
  salesforce_id TEXT,
  slack_channel TEXT,
  github_repo TEXT,
  linear_team TEXT,
  notion_page_id TEXT,
  
  mapping_confidence REAL,
  mapping_validated BOOLEAN,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (tenant_id) REFERENCES organizations(id)
);

CREATE INDEX idx_entity_user ON entity_graph(user_id, entity_type);
CREATE UNIQUE INDEX idx_entity_name ON entity_graph(user_id, tenant_id, entity_name);

-- Relationships between entities
CREATE TABLE entity_relationships (
  id TEXT PRIMARY KEY,
  entity_id TEXT NOT NULL,
  related_entity_id TEXT NOT NULL,
  relationship_type TEXT, -- 'depends_on', 'blocks', 'informs', 'is_part_of'
  
  FOREIGN KEY (entity_id) REFERENCES entity_graph(id),
  FOREIGN KEY (related_entity_id) REFERENCES entity_graph(id)
);

-- Workflow patterns (OODA loop training data)
CREATE TABLE workflow_patterns (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  pattern_type TEXT NOT NULL,
  
  -- Pattern data (JSON)
  steps TEXT, -- JSON array of steps
  typical_duration_minutes INTEGER,
  typical_participants TEXT, -- JSON array
  typical_day_of_week TEXT,
  typical_day_of_month INTEGER,
  
  confidence REAL,
  observation_count INTEGER,
  last_observed TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (tenant_id) REFERENCES organizations(id)
);

CREATE INDEX idx_pattern_user ON workflow_patterns(user_id, pattern_type);
```

### Service Implementation

```typescript
// services/continuity/src/memory.ts

import { D1Database } from '@cloudflare/workers-types';

export interface MemoryEntry {
  event_type: string;
  event_summary: string;
  entities: string[];
  urgency: 'low' | 'medium' | 'high';
  sentiment: 'positive' | 'negative' | 'neutral';
}

export class MemoryService {
  constructor(private db: D1Database) {}

  /**
   * Record an interaction (from any app)
   * This is called by every ecosystem app
   */
  async recordInteraction(
    userId: string,
    tenantId: string,
    sourceApp: string,
    entry: MemoryEntry
  ) {
    const id = crypto.randomUUID();
    
    await this.db.prepare(`
      INSERT INTO continuity_memory (
        id, user_id, tenant_id, source_app, event_type,
        event_summary, entities, urgency, sentiment, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).bind(
      id,
      userId,
      tenantId,
      sourceApp,
      entry.event_type,
      entry.event_summary,
      JSON.stringify(entry.entities),
      entry.urgency,
      entry.sentiment
    ).run();

    // Trigger entity graph update (schema AI learns about entities)
    await this.updateEntityGraph(userId, tenantId, entry.entities);
    
    // Trigger pattern detection (OODA loop analysis)
    await this.detectPatterns(userId, tenantId);

    return { id };
  }

  /**
   * Get user's memory (for context assembly)
   */
  async getUserMemory(
    userId: string,
    tenantId: string,
    options?: { limit?: number; app?: string; entity?: string }
  ) {
    let query = `
      SELECT * FROM continuity_memory
      WHERE user_id = ? AND tenant_id = ?
    `;
    const params = [userId, tenantId];

    if (options?.app) {
      query += ' AND source_app = ?';
      params.push(options.app);
    }

    if (options?.entity) {
      query += ' AND json_contains(entities, ?)';
      params.push(`"${options.entity}"`);
    }

    query += ' ORDER BY created_at DESC';
    if (options?.limit) {
      query += ` LIMIT ${options.limit}`;
    }

    const stmt = this.db.prepare(query).bind(...params);
    const result = await stmt.all();
    
    return result.results || [];
  }

  private async updateEntityGraph(
    userId: string,
    tenantId: string,
    entities: string[]
  ) {
    // Schema AI would analyze these entities and propose mappings
    // For now, just record them
    for (const entity of entities) {
      await this.db.prepare(`
        INSERT OR IGNORE INTO entity_graph (
          id, user_id, tenant_id, entity_type, entity_name,
          mapping_confidence, mapping_validated, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `).bind(
        crypto.randomUUID(),
        userId,
        tenantId,
        'unknown', // Would be classified by schema AI
        entity,
        0.5,
        false
      ).run();
    }
  }

  private async detectPatterns(userId: string, tenantId: string) {
    // Query recent interactions and look for patterns
    // This is where OODA loop training happens
    // Implementation would use statistical analysis
    // For now, placeholder
  }
}
```

### SDK Integration

```typescript
// packages/sdk-lite/src/continuity.ts

import { GatewayClient } from '@iw/core-ingress';

export class ContinuityClient {
  constructor(private gateway: GatewayClient) {}

  /**
   * Record an interaction (called by the app)
   */
  async recordInteraction(entry: {
    event_type: string;
    event_summary: string;
    entities: string[];
    urgency?: 'low' | 'medium' | 'high';
    sentiment?: 'positive' | 'negative' | 'neutral';
  }) {
    return this.gateway.executeCapability({
      type: 'continuity.record_interaction',
      user_id: this.gateway.userId,
      tenant_id: this.gateway.tenantId,
      source_app: this.gateway.appName,
      data: entry,
    });
  }

  /**
   * Get user's memory (for context in this app)
   */
  async getMemory(options?: { entity?: string; limit?: number }) {
    return this.gateway.executeCapability({
      type: 'continuity.get_memory',
      user_id: this.gateway.userId,
      tenant_id: this.gateway.tenantId,
      options,
    });
  }

  /**
   * Get entity mappings
   */
  async getEntityGraph() {
    return this.gateway.executeCapability({
      type: 'continuity.get_entity_graph',
      user_id: this.gateway.userId,
      tenant_id: this.gateway.tenantId,
    });
  }

  /**
   * Get workflow patterns (for OODA loop predictions)
   */
  async getPatterns() {
    return this.gateway.executeCapability({
      type: 'continuity.get_patterns',
      user_id: this.gateway.userId,
      tenant_id: this.gateway.tenantId,
    });
  }
}
```

---

## How Each Ecosystem App Feeds the Moat

### Chat App

```typescript
// When user discusses quarterly planning in chat
import { IntegrateWise } from '@iw/sdk-lite';

const iw = new IntegrateWise(options);

// User sends message about quarterly planning
const userMessage = "Let's talk about Q2 budget allocation";

// Chat processes and records to continuity
await iw.continuity.recordInteraction({
  event_type: 'discussion',
  event_summary: 'User discussed Q2 budget allocation in chat',
  entities: ['quarterly_planning', 'budget_allocation', 'q2_2024'],
  urgency: 'medium',
  sentiment: 'neutral',
});

// Platform now knows:
// - User discusses budget in April
// - Budget is part of quarterly planning
// - This user cares about Q2 specifically
// Entity graph links: quarterly_planning ← chat discussion
// Workflow pattern updates: "user discusses budget before approving plan"
```

### Docs App

```typescript
// When user searches for quarterly planning template
import { IntegrateWise } from '@iw/sdk-content';

const iw = new IntegrateWise(options);

const searchQuery = "quarterly planning template";

// Do the search
const results = await iw.knowledge.search(searchQuery);

// Record to continuity
await iw.continuity.recordInteraction({
  event_type: 'search',
  event_summary: `User searched for "${searchQuery}" in docs`,
  entities: ['quarterly_planning', 'template', 'process_documentation'],
  urgency: 'medium',
  sentiment: 'neutral',
});

// Platform now knows:
// - User searches for planning templates
// - User likes templates (prefers existing patterns)
// Entity graph links: quarterly_planning ← template
// OODA loop learns: "user needs templates before planning"
```

### Ops App

```typescript
// When user schedules quarterly planning process
import { IntegrateWise } from '@iw/sdk-minimal';

const iw = new IntegrateWise(options);

await iw.continuity.recordInteraction({
  event_type: 'creation',
  event_summary: 'User scheduled Q2 2024 planning process',
  entities: ['quarterly_planning', 'process_execution', 'q2_2024', 'approvers'],
  urgency: 'high',
  sentiment: 'positive',
});

// Platform now knows:
// - User schedules planning processes
// - Timing: typically early April
// - Participants: consistent approver list
// Entity graph links: quarterly_planning ← process, approvers
// Workflow pattern: "user schedules same approvers each quarter"
```

### Platform Core

```typescript
// When user approves quarterly plan
import { IntegrateWise } from '@iw/sdk-full';

const iw = new IntegrateWise(options);

await iw.continuity.recordInteraction({
  event_type: 'approval',
  event_summary: 'User approved Q2 2024 plan with conditions',
  entities: ['quarterly_planning', 'approval', 'q2_2024', 'finance_review'],
  urgency: 'high',
  sentiment: 'positive',
});

// Platform now has COMPLETE picture:
// - User discusses budget (chat)
// - Searches for templates (docs)
// - Schedules process (ops)
// - Approves plan (platform)
// 
// Entity graph: quarterly_planning is completely mapped
// Workflow pattern: Complete approval sequence learned
// OODA loop: Next quarter, platform can predict and automate
```

---

## The Moat Strengthens

After this quarterly planning cycle, the platform knows:

```
User's Quarterly Planning Pattern:
├─ Timing: First week of quarter month (e.g., April for Q2)
├─ Discussion: Chat discussions about budget/strategy
├─ Research: Searches docs for templates and past processes
├─ Preparation: Schedules meeting with consistent participants
├─ Approval: Multi-step approval with finance review
└─ Duration: Typical 2-hour approval window

Entity Graph:
├─ quarterly_planning ↔ budget_allocation ↔ hiring_plan
├─ quarterly_planning ↔ [salesforce opp] ↔ [slack channel] ↔ [linear cycle]
└─ Approvers: Always includes CFO and VP Sales

Next Quarter (Prediction):
Platform proactively suggests:
  "Time for Q3 planning. Last year you discussed budget first. 
   Here's the planning template, your team, and approval timeline."

Switching Cost:
- Competitor starts with: Empty continuity
- We have: 2 years of planning data
- We predict: User's needs before asking
- They get: Generic suggestions
- User thinks: "Why would I leave a system that knows me?"
```

---

## Implementation Roadmap

### Week 1: Foundation
- [ ] Create continuity service
- [ ] Implement memory tables (D1)
- [ ] Build memory recording API
- [ ] Test with single app (chat)

### Week 2: Enrichment
- [ ] Implement entity graph
- [ ] Build schema AI (entity mapping)
- [ ] Create entity graph queries
- [ ] Test with multiple apps

### Week 3: Intelligence
- [ ] Implement workflow pattern detection
- [ ] Build OODA loop training
- [ ] Create pattern queries
- [ ] Integrate with intelligence service

### Week 4+: Ecosystem Integration
- [ ] Integrate with all ecosystem apps
- [ ] Each app records to continuity
- [ ] Monitor moat growth
- [ ] Build user-facing continuity insights

---

## Success Criteria

✓ All interactions logged to continuity
✓ Entity graph accurate for 95%+ of entities
✓ Workflow patterns detected with 90%+ confidence
✓ OODA loop predictions improve week-over-week
✓ Switching cost metrics increasing

The stronger the continuity layer, the stronger the moat.
