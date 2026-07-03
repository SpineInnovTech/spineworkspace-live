# Memory Architecture: Multi-Platform (Cloudflare + Vercel + Upstash)

## The Complete Picture

**Organizational memory serves HUMANS first** - with architectural layers for persistence, speed, and reasoning:

```
┌─────────────────────────────────────────────────────────────┐
│  VERCEL (Frontend) - Where Humans Make Decisions            │
│  ├─ Dashboard: Show similar past decisions                  │
│  ├─ Context Panel: Team patterns, standards, mappings       │
│  └─ Decision UI: Armed with organizational memory           │
└─────────────────────────────────────────────────────────────┘
         ↑                          ↑
         │ (1) Query memory         │ (2) Write decisions
         │                          │
┌────────┴──────────────────────────┴──────────────────────────┐
│  CLOUDFLARE WORKERS (Edge) - Memory Processing Layer         │
│  ├─ Reason over memory (Workers AI)                          │
│  ├─ Contextualize decisions (pattern matching)               │
│  ├─ Transform memory for human consumption                   │
│  └─ Route to correct storage (cache vs persistent)           │
└────────┬───────────────────────────┬──────────────────────────┘
         │                           │
    (3) Cache queries           (4) Persist important
         │                           │
┌────────▼──────────┐      ┌────────▼──────────────┐
│  UPSTASH REDIS    │      │  R2 (Cloudflare)     │
│  (In-memory)      │      │  (Object Storage)    │
│  ├─ Active memory │      │  ├─ Memory backups   │
│  ├─ Sessions      │      │  ├─ Archive          │
│  ├─ Cache         │      │  └─ Compliance       │
│  └─ TTL: Hours    │      │  TTL: Permanent      │
└───────────────────┘      └──────────────────────┘
```

---

## Data Flow: HUMAN DECISION → MEMORY CAPTURE

### 1. Human Makes Decision in Vercel Dashboard
```
User clicks "Approve $150K deal"
  ↓
Vercel captures: {
  action: "approval",
  amount: 150000,
  approver: "cto",
  time: 2.5 hours from submission,
  entities: {
    salesforce_id: "account-123",
    hubspot_id: "company-456",
    slack_channel: "#customer-xyz"
  }
}
```

### 2. Vercel Sends to Cloudflare Worker
```
POST https://worker.example.com/memory/record

{
  type: "human_decision",
  source: "vercel-dashboard",
  content: { ...decision data... },
  human_context: {
    user_id: "cto",
    role: "CTO",
    team: "executive"
  }
}
```

### 3. Cloudflare Worker Processes
```typescript
// worker.ts
export default {
  async fetch(request) {
    const decision = await request.json()
    
    // Reason over decision using Workers AI
    const insight = await env.AI.run(
      'OpenAI/GPT-4',
      {
        prompt: `Analyze this decision: ${JSON.stringify(decision)}
                 What pattern does it suggest?`
      }
    )
    
    // Store in Upstash (active cache)
    await env.UPSTASH.set(
      `decision:${decision.id}`,
      { ...decision, insight }
    )
    
    // Store in R2 (archive)
    await env.R2.put(
      `decisions/2026-07/${decision.id}.json`,
      JSON.stringify({ ...decision, insight })
    )
    
    return new Response('Recorded')
  }
}
```

### 4. Human Queries Memory from Vercel
```
User viewing "Similar approvals" context panel
  ↓
Vercel: GET /api/memory/similar-decisions?amount=150000

```typescript
// pages/api/memory/similar-decisions.ts (Vercel)
export default async function handler(req, res) {
  const { amount } = req.query
  
  // Call Cloudflare Worker for reasoning
  const similar = await fetch(
    `https://worker.example.com/memory/find-similar?amount=${amount}`
  )
  
  const results = await similar.json()
  
  res.json({
    past_decisions: [
      {
        amount: 150000,
        approver: 'cto',
        time_hours: 2.5,
        success: true,
        link_to_deal: 'salesforce:account-123'
      },
      { ...more decisions... }
    ],
    pattern: 'CTO approves >$100K in ~2-3 hours',
    standard: 'Team standard: loop CFO if >$250K'
  })
}
```

---

## Storage Architecture

### UPSTASH REDIS (Fast, In-Memory)
**What to store:** Active organizational memory
**TTL:** Hours to days
**Access:** Sub-millisecond

```typescript
// Active decision patterns
memory:kiro:decisions:approval-pattern
memory:kiro:decisions:timing-avg
memory:cursor:rules:coding-standards
memory:team:approvers:routing-rules
memory:entities:mapping:salesforce→hubspot
```

**Size:** ~100MB (frequently accessed)
**Cost:** Pay-per-operation (cheap)

### R2 (Persistent Storage)
**What to store:** Historical archive, backups
**TTL:** Permanent
**Access:** Sub-second (edge cached)

```
decisions/2026-07/decision-123.json
decisions/2026-06/decision-456.json
...
team-standards/coding-guidelines.json
team-standards/approval-workflows.json
entity-mappings/salesforce→hubspot.json
entity-mappings/github→linear.json
```

**Size:** ~1-10GB (complete history)
**Cost:** $0.015 per GB/month (very cheap)

### VERCEL POSTGRES (Relational Metadata)
**What to store:** Queryable metadata about decisions
**Schema:**
```sql
decisions (
  id UUID,
  approver_id VARCHAR,
  amount INTEGER,
  category VARCHAR,
  timestamp TIMESTAMP,
  entities JSONB,  -- which tools involved
  outcome VARCHAR,  -- approved/rejected
  time_to_decision INTERVAL
);

approval_patterns (
  id UUID,
  approver_id VARCHAR,
  avg_approval_time INTERVAL,
  approval_rate FLOAT,
  common_categories TEXT[]
);

entity_mappings (
  id UUID,
  source_system VARCHAR,
  source_id VARCHAR,
  target_system VARCHAR,
  target_id VARCHAR,
  last_synced TIMESTAMP
);
```

---

## Triage Path: How Humans Use Memory

### Step 1: Human Opens Decision UI in Vercel
```
Dashboard shows:
├─ Current decision: "Approve $200K deal"
├─ [Context Panel]
│  ├─ Similar approvals: 3 past decisions for similar amount
│  ├─ Timing: "Usually takes 2-3 hours for $200K"
│  ├─ Approvers: "CTO and CFO typically sign off"
│  └─ Standard: "Amount >$150K requires CFO co-approval"
└─ [Action Buttons]
   ├─ Approve
   ├─ Request More Info
   └─ Escalate
```

### Step 2: Human Requests Context
```
User clicks "Show similar decisions"
  ↓
Vercel calls: GET /api/memory/similar?type=approval&amount=200000
  ↓
Cloudflare Worker:
  1. Query Upstash (fast) for active patterns
  2. Use Workers AI to reason: "What's relevant?"
  3. Return top 3-5 similar past decisions with outcomes
  ↓
Vercel displays:
  - Past decision 1: Approved, 3.2 hours, successful
  - Past decision 2: Approved, 2.8 hours, successful
  - Past decision 3: Rejected initially, approved after revision
```

### Step 3: Human Makes Decision (Armed with Memory)
```
User clicks "Approve"
  ↓
Decision recorded to Cloudflare Worker
  ↓
Worker:
  1. Stores in Upstash (for next 30 days active)
  2. Archives to R2 (forever)
  3. Updates approval_patterns table
  4. Notifies related systems (Slack, etc.)
```

### Step 4: Next Human Gets Better Context
```
3 months later, new person needs to approve similar deal
  ↓
Sees past 10+ similar decisions
  ↓
Pattern shows: "This type of approval averaged 2.7 hours"
  ↓
Makes faster, more consistent decision
```

---

## Cloudflare Workers Code Pattern

### Memory Write Handler
```typescript
// src/index.ts
export interface Env {
  UPSTASH: DurableObject;  // Redis namespace
  R2: R2Bucket;             // S3-compatible storage
  AI: Ai;                    // Workers AI runtime
}

export default {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url)
    
    if (url.pathname === '/memory/record' && request.method === 'POST') {
      const decision = await request.json()
      
      // Reason over memory
      const analysis = await env.AI.run(
        '@cf/meta/llama-2-7b-chat-int8',
        {
          prompt: `Analyze decision: ${JSON.stringify(decision)}
                   Identify: 1) Decision pattern, 2) Team standard violated?, 3) Recommendation`
        }
      )
      
      // Store in Upstash (30 day TTL)
      await env.UPSTASH.put(
        `decision:${decision.id}`,
        JSON.stringify({ ...decision, analysis })
      )
      
      // Archive to R2
      await env.R2.put(
        `decisions/${new Date().toISOString().split('T')[0]}/${decision.id}.json`,
        JSON.stringify({ ...decision, analysis }),
        { customMetadata: { processed: 'true' } }
      )
      
      return new Response('Recorded', { status: 201 })
    }
    
    if (url.pathname === '/memory/similar' && request.method === 'GET') {
      const { type, amount } = Object.fromEntries(url.searchParams)
      
      // Query Upstash for similar decisions
      const keys = await env.UPSTASH.scan(
        `decision:*:${type}:${amount}*`
      )
      
      const decisions = await Promise.all(
        keys.map(k => env.UPSTASH.get(k))
      )
      
      return Response.json({
        similar: decisions,
        count: decisions.length,
        pattern: analyzePattern(decisions)
      })
    }
    
    return new Response('Not found', { status: 404 })
  }
}
```

### Query Handler in Vercel
```typescript
// apps/web/app/api/memory/similar-decisions.ts
import { Redis } from '@upstash/redis'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type')
  const amount = searchParams.get('amount')
  
  // Call Cloudflare Worker for reasoning
  const response = await fetch(
    `https://your-worker.workers.dev/memory/similar?type=${type}&amount=${amount}`,
    {
      headers: {
        'Authorization': `Bearer ${process.env.CF_WORKER_TOKEN}`
      }
    }
  )
  
  const { similar, pattern } = await response.json()
  
  return Response.json({
    past_decisions: similar.map(d => ({
      ...d,
      human_readable: `${d.approver} approved $${d.amount} in ${d.time_hours}h`
    })),
    team_pattern: pattern,
    recommendation: generateRecommendation(similar, pattern)
  })
}

function generateRecommendation(decisions: any[], pattern: string) {
  const avgTime = decisions.reduce((sum, d) => sum + d.time_hours, 0) / decisions.length
  const approvers = [...new Set(decisions.map(d => d.approver))]
  
  return {
    expected_time_hours: avgTime,
    likely_approvers: approvers,
    notes: `Similar decisions averaged ${avgTime.toFixed(1)} hours`
  }
}
```

---

## Data Flow Summary

```
HUMAN (Vercel Dashboard)
    │
    ├─ Writes decision → Cloudflare Worker
    │                        │
    │                        ├─ AI reasoning (Workers AI)
    │                        ├─ Cache (Upstash Redis)
    │                        └─ Archive (R2)
    │
    └─ Queries context ← Cloudflare Worker (reasoning layer)
                              │
                              ├─ Fast lookup (Upstash)
                              ├─ Historical (R2)
                              └─ Transform for human consumption
```

---

## Benefits of This Architecture

| Layer | Purpose | Technology | Cost | Speed |
|-------|---------|-----------|------|-------|
| Frontend | Human interaction | Vercel | Included | Instant |
| Processing | Reason over memory | CF Workers AI | $0.25/M requests | 50-200ms |
| Cache | Active patterns | Upstash Redis | $0.20/M ops | <1ms |
| Archive | Historical memory | R2 | $0.015/GB/month | <100ms (edge) |
| Metadata | Queryable records | Vercel Postgres | Included | <100ms |

**Total cost:** ~$20-30/month for organizational memory that drives all human decisions

---

## Implementation Roadmap

### Phase 1: Triage & Structure
- [ ] Read all 9 memory folders
- [ ] Parse and categorize content
- [ ] Map to appropriate storage layers

### Phase 2: Build Cloudflare Worker
- [ ] Create memory write endpoint
- [ ] Create memory query endpoint
- [ ] Integrate Workers AI for reasoning

### Phase 3: Build Vercel API
- [ ] `/api/memory/record` - Write decision
- [ ] `/api/memory/similar` - Query similar decisions
- [ ] `/api/memory/patterns` - Get team patterns
- [ ] `/api/memory/standards` - Get team standards

### Phase 4: Update Vercel Dashboard
- [ ] Add context panel to decision UI
- [ ] Show similar past decisions
- [ ] Show team patterns & standards
- [ ] Show recommendation

### Phase 5: Migrate Local Folders
- [ ] Backup all 9 folders
- [ ] Execute migration to Upstash → R2
- [ ] Update .gitignore
- [ ] Remove local tracking

---

## Success Criteria

- [ ] Humans can see organizational memory in decision UI
- [ ] Query time <500ms for context panel
- [ ] All 9 memory folders migrated
- [ ] Zero data loss
- [ ] Cost <$50/month
- [ ] Decisions recorded automatically
- [ ] Patterns visible after 2+ weeks

This architecture puts **HUMAN DECISION-MAKING first**, with organizational memory as the backbone.
