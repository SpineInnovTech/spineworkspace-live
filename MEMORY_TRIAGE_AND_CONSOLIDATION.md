# Memory Triage & Consolidation Plan

## What is Upstash Memory?

Upstash Redis = Serverless key-value store for **organizational continuity memory**

**Uses:**
- Store team decisions, patterns, context
- Fast retrieval (sub-millisecond)
- Distributed (accessible from any service)
- Persistent (data survives restarts)
- No local file storage needed

**Environment Variables Available:**
- `KV_REST_API_URL` - Redis endpoint
- `KV_REST_API_TOKEN` - Authentication token

---

## How Upstash Memory Works

### Basic Operations

```typescript
import { Redis } from '@upstash/redis'

const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
})

// Store organizational memory (decisions, patterns)
await redis.set('org:decisions:2026-07-03', {
  decision: 'Use Neon as primary DB',
  maker: 'CTO',
  timestamp: Date.now(),
  context: 'Consolidation plan'
})

// Retrieve specific memory
const decision = await redis.get('org:decisions:2026-07-03')

// Store team continuity (who approved what, timing)
await redis.set('team:approvals:user123', [
  { approved: 5, rejected: 1, avg_time: 2.5 }
])

// Store context (entity relationships)
await redis.set('context:entity:salesforce-account-123', {
  hubspot_id: 'company-456',
  slack_channel: '#customer-xyz',
  github_org: 'customer-repo',
  jira_project: 'CUST'
})

// Set with TTL (auto-expire after X seconds)
await redis.set('session:user123', sessionData, { ex: 3600 })

// Increment counters
await redis.incr('counter:total-decisions')
```

---

## TRIAGE: What's in Each Memory Folder

### `.claude/` - Claude AI Context
**Contains:** Conversation history, system prompts, reasoning chains
**Type:** Organizational AI learning
**To Migrate:**
- Key: `memory:claude:conversations:2026`
- Value: Structured conversation summaries
- TTL: 30 days (learning data)

### `.cursor/` - Cursor Editor Context
**Contains:** Editor state, recently opened files, search history
**Type:** Developer workflow patterns
**To Migrate:**
- Key: `memory:cursor:dev-workflow:user123`
- Value: Most frequent edit patterns
- TTL: 7 days (transient)

### `.cursorrules` - Cursor Rules File
**Contains:** Development rules, code standards, patterns
**Type:** Team coding standards
**To Migrate:**
- Key: `memory:cursor:rules:coding-standards`
- Value: Team-agreed coding patterns
- TTL: Permanent (never expires)

### `.kimi/` - Kimi AI Context
**Contains:** Kimi conversations, analysis chains
**Type:** Organizational reasoning memory
**To Migrate:**
- Key: `memory:kimi:analyses:2026`
- Value: Summary of key analyses
- TTL: 30 days

### `.kiro/` - Kiro AI Context
**Contains:** Kiro reasoning, decision chains
**Type:** Decision-making patterns
**To Migrate:**
- Key: `memory:kiro:decisions:patterns`
- Value: Decision patterns (who decides what, timing)
- TTL: Permanent

### `.opencode/` - OpenCode Context
**Contains:** Code review patterns, feedback
**Type:** Code review continuity
**To Migrate:**
- Key: `memory:opencode:review-patterns`
- Value: Common review comments, patterns
- TTL: 30 days (learning data)

### `.iw-memory/` - v0 Memory Folder
**Contains:** Continuity records, system learning
**Type:** Platform continuity memory
**To Migrate:**
- Key: `memory:iw:continuity:*`
- Value: All continuity records
- TTL: Permanent

### `integratewise-ai-workspace/` - AI Workspace Context
**Contains:** Workspace-specific continuity, entity graph
**Type:** Organizational structure
**To Migrate:**
- Key: `workspace:continuity:entity-graph`
- Value: Full entity relationship map
- TTL: Permanent

### `integratewise-continuity-bridge/` - Continuity Bridge
**Contains:** Cross-system continuity mappings
**Type:** Integration continuity
**To Migrate:**
- Key: `continuity:bridge:mappings`
- Value: Salesforce ↔ HubSpot ↔ GitHub ↔ Slack mappings
- TTL: Permanent

---

## Consolidation: Migration to Upstash

### Step 1: Read from Local Folders
```typescript
import fs from 'fs'
import path from 'path'

async function migrateMemory() {
  const memoryFolders = [
    '.claude', '.cursor', '.kimi', '.kiro', '.opencode', 
    '.iw-memory', 'integratewise-ai-workspace', 
    'integratewise-continuity-bridge'
  ]

  for (const folder of memoryFolders) {
    const files = fs.readdirSync(folder, { recursive: true })
    
    for (const file of files) {
      const content = fs.readFileSync(path.join(folder, file), 'utf-8')
      
      // Parse and categorize
      const memory = parseMemory(folder, file, content)
      
      // Store in Upstash
      await storeInUpstash(memory)
    }
  }
}
```

### Step 2: Store in Upstash with Proper Structure
```typescript
import { Redis } from '@upstash/redis'

const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
})

async function storeInUpstash(memory) {
  const key = `memory:${memory.source}:${memory.category}:${memory.id}`
  
  await redis.set(key, {
    source: memory.source,           // 'claude', 'cursor', etc.
    category: memory.category,        // 'decisions', 'patterns', etc.
    content: memory.content,          // Actual data
    timestamp: memory.timestamp,      // When created
    ttl: memory.ttl,                  // How long to keep
    version: 1                        // For migrations
  }, {
    ex: memory.ttl ? (memory.ttl * 24 * 60 * 60) : undefined  // Convert days to seconds
  })
}
```

### Step 3: Query Memory from Upstash (in Services)
```typescript
// In any service that needs organizational context:
const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
})

// Get team coding standards
const codingStandards = await redis.get('memory:cursor:rules:coding-standards')

// Get decision patterns
const approvalPatterns = await redis.get('memory:kiro:decisions:patterns')

// Get entity mappings
const entityGraph = await redis.get('continuity:bridge:mappings')

// List all memories from a source
const claudeMemories = await redis.keys('memory:claude:*')
```

---

## Key-Value Structure for Upstash

### Organizational Memory Keys
```
memory:claude:conversations:2026              → Summarized Claude discussions
memory:cursor:dev-workflow:user123            → Developer patterns
memory:cursor:rules:coding-standards          → Team coding rules
memory:kimi:analyses:2026                     → Key analyses done
memory:kiro:decisions:patterns                → Decision-making patterns
memory:opencode:review-patterns               → Code review patterns
memory:iw:continuity:entity-graph             → Entity relationships
workspace:continuity:entity-graph             → Workspace structure
continuity:bridge:mappings                    → Cross-system mappings
```

### Organizational Context Keys
```
org:decisions:2026-07                         → Decision archive
org:approvals:approval-123                    → Approval chain history
org:patterns:workflow-sequences                → Workflow patterns
team:member:user123:context                   → User continuity
team:integrations:active                      → Active integration mappings
```

### Session/Transient Keys (with TTL)
```
session:user123                               → User session (TTL: 1 hour)
cache:api-response:endpoint-123               → API cache (TTL: 5 min)
lock:process:import-salesforce                → Process lock (TTL: 30 sec)
```

---

## Migration Execution Steps

### Phase 1: Backup (Safe)
```bash
# Create backup of all memory folders
tar -czf memory-backup-$(date +%Y%m%d).tar.gz \
  .claude .cursor .kimi .kiro .opencode .iw-memory \
  integratewise-ai-workspace integratewise-continuity-bridge

# Store backup securely
mv memory-backup-*.tar.gz backups/
```

### Phase 2: Read & Structure (Analyze)
```typescript
// services/memory-migrator/src/index.ts
// - Read each folder
// - Parse content
// - Identify memory type
// - Structure for Upstash
// - Write to temporary staging
```

### Phase 3: Write to Upstash (Migrate)
```typescript
// services/memory-migrator/src/upstash-writer.ts
// - Connect to Upstash Redis
// - Write each memory with proper key structure
// - Set appropriate TTL
// - Verify all keys written
```

### Phase 4: Verify (Test)
```typescript
// services/memory-migrator/src/verify.ts
// - Read from Upstash
// - Compare with source
// - Ensure no data loss
// - Verify TTLs set correctly
```

### Phase 5: Update Gitignore (Cleanup)
```bash
# After verification, add to .gitignore
echo ".claude/" >> .gitignore
echo ".cursor/" >> .gitignore
echo ".kimi/" >> .gitignore
echo ".kiro/" >> .gitignore
echo ".opencode/" >> .gitignore
echo ".iw-memory/" >> .gitignore

# Remove from git tracking (but keep locally during transition)
git rm --cached -r .claude .cursor .kimi .kiro .opencode .iw-memory

# Commit cleanup
git commit -m "chore: migrate organizational memory to Upstash Redis"
```

---

## Services That Need Access to Memory

Once migrated to Upstash, these services should read from it:

1. **Intelligence Service** - Access decision patterns, approval patterns
2. **Twin Service** - Access user workflow patterns
3. **Memory Service (Hermes)** - Access organizational memory
4. **Continuity Service** - Access entity graph mappings
5. **Governance Service** - Access coding standards, team rules
6. **Pipeline Service** - Access workflow patterns for optimization

---

## Timeline

- **Triage** (This document) - Identify what's in each folder ✓
- **Write Migration Code** - Create migrator service (1-2 days)
- **Test Migration** - Run on backup, verify (1 day)
- **Execute Migration** - Write all memory to Upstash (1 hour)
- **Verify & Cleanup** - Update .gitignore, commit (1 day)

---

## Success Criteria

- [ ] All 9 memory folders backed up
- [ ] All content parsed and categorized
- [ ] All data written to Upstash with correct keys
- [ ] TTLs set appropriately
- [ ] Services can query Upstash for memory
- [ ] Local folders in .gitignore
- [ ] Zero data loss
- [ ] Performance acceptable (sub-100ms queries)

