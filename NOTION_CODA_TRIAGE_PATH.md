# Notion → Coda Triage Path: Human-Centric Memory Consolidation

## The Complete Flow

```
Agents capture memory
        ↓
    NOTION (Triage Channel)
    ├─ Raw decisions
    ├─ Patterns
    ├─ Context
    └─ Cross-system mappings
        ↓
    NOTION BOT (Triage Processor)
    ├─ Parse & structure
    ├─ Categorize (decision/pattern/standard)
    ├─ Extract actionable items
    └─ Format for human consumption
        ↓
      CODA (Human Operating Surface + Knowledge Base)
      ├─ Structured view of organizational memory
      ├─ "Similar past decisions" section
      ├─ "Team patterns & standards" section
      └─ APPROVAL BUTTONS (organization decision points)
        ↓
    Human Presses Button
    ├─ Approves decision
    ├─ Action executes
    └─ Approval recorded as NEW organizational memory
        ↓
    Back to System
    ├─ Upstash Redis (active cache)
    ├─ R2 (permanent archive)
    ├─ Postgres (metadata + approvals)
    └─ Next decision has even richer context
```

---

## Phase 1: TRIAGE (What's in the 9 Memory Folders?)

### Memory Folders → Notion Intake

**Source Folders (Local):**
```
.claude/                           → Notion: AI Reasoning Channel
.cursor/ + .cursorrules            → Notion: Developer Standards Channel
.kimi/ + .kiro/                    → Notion: Decision Patterns Channel
.opencode/                         → Notion: Code Review Channel
.iw-memory/                        → Notion: Platform Continuity Channel
integratewise-ai-workspace/        → Notion: Workspace Continuity Channel
integratewise-continuity-bridge/   → Notion: System Mappings Channel
```

**What goes into Notion:**
- Raw decision records (timestamp, actor, decision, reasoning)
- Pattern observations (who approves what, timing, conditions)
- Standard statements (team agreements, rules, preferences)
- Entity mappings (Salesforce ↔ HubSpot ↔ GitHub ↔ Slack)
- Context chains (why this decision was made, what led to it)

### Notion Bot Triage Process

**Bot reads Notion channel:**
```
1. Parse entry (date, actor, decision, metadata)
2. Categorize:
   - DECISION: Approval (timestamp, amount, approver)
   - PATTERN: Recurring sequence (timing, participants)
   - STANDARD: Team agreement (rule, scope, condition)
   - MAPPING: Cross-system relationship
3. Extract for Coda:
   - What would human need to know?
   - What decision are they about to make?
   - What similar past decisions exist?
4. Format and push to Coda
```

---

## Phase 2: CONSOLIDATION (Coda as Human Operating Surface)

### Coda Structure for Human Decisions

**Coda Workspace: "Organizational Memory"**

```
├─ Dashboard (Home)
│  └─ "Today's Decisions" 
│     ├─ Pending approvals (with context)
│     └─ Recent decisions (for reference)
│
├─ Decision Center (Approval Interface)
│  ├─ Proposal detail
│  │  ├─ What: Description
│  │  ├─ Why: Reasoning
│  │  ├─ Who: Requestor
│  │  ├─ Similar past decisions (from memory)
│  │  ├─ Team patterns (from memory)
│  │  ├─ Standards that apply (from memory)
│  │  └─ BUTTONS:
│  │     ├─ [Approve] → Records decision
│  │     ├─ [Reject] → Records rejection + reason
│  │     └─ [Needs more info] → Loops back
│  │
│  └─ Decision record (auto-created on approve/reject)
│     ├─ Timestamp
│     ├─ Approver
│     ├─ Decision
│     ├─ Time to approve
│     └─ Exception flag (if unusual)
│
├─ Memory Library (Knowledge Base)
│  ├─ Past Decisions (searchable)
│  │  └─ Filter by: timeframe, type, approver, amount
│  ├─ Team Patterns
│  │  ├─ "Approval patterns by amount"
│  │  ├─ "Who approves what"
│  │  └─ "Average approval time by type"
│  └─ Team Standards
│     ├─ "Approval thresholds"
│     ├─ "Required participants"
│     └─ "SLAs by type"
│
├─ Integration Mappings
│  ├─ Salesforce ↔ HubSpot
│  ├─ GitHub ↔ Jira
│  └─ Slack ↔ [system]
│
└─ System Mappings
   ├─ Entities defined
   ├─ Relationships
   └─ Cross-system references
```

### Human Decision Flow in Coda

**Scenario: Sales VP approving $200K deal**

```
1. VP opens Coda Dashboard
   → Sees "New Approval Needed: $200K Deal"

2. VP clicks the decision
   → Coda shows:
      PROPOSAL:
      ├─ Customer: Acme Corp
      ├─ Amount: $200K
      ├─ Term: 2 years
      └─ Requestor: Sales Manager John
      
      CONTEXT (from organizational memory):
      ├─ Similar past decisions:
      │  └─ "$175K deal approved in 2.3 hours" (3 weeks ago)
      │  └─ "$250K deal approved in 5.1 hours" (1 month ago)
      ├─ Team pattern:
      │  └─ Deals >$150K average 3.2 hours
      │  └─ Usually needs CFO + VP approval
      └─ Standard:
         └─ ">$150K requires CFO sign-off"

3. VP reads context + sees recommendation:
   "Route to CFO next (based on pattern)"

4. VP clicks [APPROVE]
   → Coda button sends approval to system
   → Records: VP approved, 4.2 hours total, no flags
   → New decision becomes organizational memory
```

---

## Phase 3: SYNC APPROVALS BACK TO SYSTEM

### Coda Approvals → Upstash/R2 + Postgres

**When human clicks Approve/Reject in Coda:**

```typescript
1. Coda button triggers webhook
2. System receives approval event:
   {
     decision_id: "approval-123",
     approver: "sales-vp-1",
     decision: "APPROVED",
     reasoning: "Matches historical pattern",
     amount: 200000,
     timestamp: 2026-07-03T14:22:00Z,
     time_to_decision: 4.2,
     exception_flags: []
   }

3. Store in three places:
   a) Upstash Redis:
      Key: "approval:2026-07-03:decision-123"
      TTL: 30 days (active reference)
   
   b) R2 Archive:
      Path: "approvals/2026/07/decision-123.json"
      (permanent record)
   
   c) Postgres Table (metadata):
      INSERT INTO approval_decisions (
        approver_id, decision, amount, timing, created_at
      )
      (enables querying: "avg approval time by amount")

4. Pattern detection kicks off:
   - Is this approval pattern unusual? (flag if >2 std devs)
   - Update team pattern bucket
   - Next similar decision gets better context
```

---

## Phase 4: THE LOOP CLOSES

**Organization learns:**

```
Decision 1: VP approves $200K in 4.2 hours
            ↓
            Recorded as organizational memory
            ↓
Decision 2: Different VP sees similar deal
            ↓
            Coda shows: "Last similar decision: 4.2 hours"
            ↓
            Decision 2 VP knows: Should expect 4-5 hours
            ↓
            If Decision 2 VP decides in 3 hours (exception)
            ↓
            System flags as "unusual pattern"
            ↓
            Next VP sees: "Rare but possible: 3 hours"
            ↓
            Organization gets smarter every decision
```

---

## Data Consolidation: Folder → Notion → Coda → System

### From 9 Local Folders to Coda + Upstash/R2

**Step 1: Backup local folders**
```bash
tar -czf memory-folders-backup.tar.gz \
  .claude .cursor .kimi .kiro .opencode \
  .iw-memory integratewise-ai-workspace integratewise-continuity-bridge
```

**Step 2: Create Notion channels (one per memory type)**
```
Notion Workspace: "IntegrateWise Memory"
├─ AI Reasoning (Claude/Kimi/Kiro reasoning chains)
├─ Developer Standards (.cursor, .cursorrules)
├─ Code Review Patterns (.opencode)
├─ Decision Patterns (all past approvals)
├─ Platform Continuity (.iw-memory)
├─ Workspace Structure (integratewise-ai-workspace)
└─ System Mappings (integratewise-continuity-bridge)
```

**Step 3: Parse local folders → Notion**
```typescript
// For each memory folder:
1. Read all files
2. Parse content
3. Extract records (decisions, patterns, standards)
4. Create Notion database entry
5. Format for Notion API
6. POST to Notion channel
```

**Step 4: Notion Bot processes → Projects to Coda**
```typescript
// Notion bot (scheduled daily):
1. Read new Notion entries
2. Categorize each entry
3. Extract human-actionable items
4. Push structured data to Coda
5. Update Coda dashboards
```

**Step 5: Human makes decisions in Coda**
```
Coda button clicks → Webhook → System records approval
      ↓
   Upstash (30-day cache)
   R2 (permanent)
   Postgres (queryable)
      ↓
Next decision gets richer context
```

---

## Implementation Sequence

### Week 1: Triage (Analyze & Structure)
- [ ] Parse 9 memory folders
- [ ] Categorize all content
- [ ] Create Notion channels
- [ ] Upload to Notion

### Week 2: Notion Bot (Processor)
- [ ] Build Notion bot
- [ ] Triage logic (parse → categorize → format)
- [ ] Test on sample data

### Week 3: Coda Surface (Human Interface)
- [ ] Design Coda workspace
- [ ] Create decision templates
- [ ] Add approval buttons (webhooks)
- [ ] Build context panels (show similar decisions)

### Week 4: Sync Loop (Close the Circle)
- [ ] Build webhook receivers
- [ ] Store approvals (Upstash/R2/Postgres)
- [ ] Update patterns
- [ ] Verify loop integrity

### Week 5: Cutover & Cleanup
- [ ] Test full loop (decision → approval → memory)
- [ ] Verify zero data loss
- [ ] Update .gitignore (local folders no longer tracked)
- [ ] Remove local folders from git

---

## Tech Stack for Triage Path

**Notion Integration:**
- Notion API (database creation, entries)
- Notion bot (JavaScript/Python)

**Coda Integration:**
- Coda API (doc updates, button webhooks)
- Coda buttons (approval triggers)

**System Integration:**
- Webhook receiver (Vercel API route)
- Upstash Redis (cache)
- R2 (archive)
- Postgres (metadata)

**Architecture:**
```
Local folders → Notion (API) → Notion Bot (scheduled)
                                    ↓
                              Coda API → Coda Workspace
                                    ↓
                              Coda buttons (click)
                                    ↓
                        Webhook → Vercel API routes
                                    ↓
                        Upstash + R2 + Postgres
```

---

## Success Criteria

- [ ] All 9 folders analyzed and categorized
- [ ] Notion channels created with all memory
- [ ] Notion bot triages and formats correctly
- [ ] Coda workspace displays organizational memory
- [ ] Human can see similar past decisions
- [ ] Human can press Coda button to approve
- [ ] Approval recorded in Upstash/R2/Postgres
- [ ] Next similar decision sees new pattern
- [ ] Zero data loss in consolidation
- [ ] Local folders removed (in .gitignore)

---

## This is the Correct Triage Path

**Not:** Delete folders (they're garbage)
**Not:** Just Upstash (no human interface)

**Correct:** 
- Local folders → **Notion** (intake + triage)
- Notion Bot → **Coda** (human operating surface)
- Coda buttons → **System** (approvals as memory)
- Loop closes → **Organization learns**

