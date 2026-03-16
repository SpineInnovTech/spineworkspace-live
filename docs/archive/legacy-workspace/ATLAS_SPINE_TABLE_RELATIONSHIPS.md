# Atlas Spine: Complete Table Relationship Architecture

**Date:** 2026-01-18  
**System:** Airtable-based Atlas Spine Architecture  
**Purpose:** Central relationship registry connecting all operational entities

---

## THE SPINE CONCEPT

The **Master Spine** operates as the hub-and-spoke architecture's central coordination point. Every meaningful relationship between entities flows through this spine, creating a traceable, auditable connection map across the entire organization's data landscape.

**Key Principle:** Nothing exists in a vacuum. Every meaningful piece of data connects to the broader context through the spine.

---

## PRIMARY SPINE TABLE: MASTER_SPINE

### Core Fields

| Field Name | Type | Description |
|------------|------|-------------|
| **Spine ID** | Auto-number | Primary Key (spine_000001, spine_000002, etc.) |
| **Source Entity** | Link to 01_ENTITIES | The originating entity |
| **Target Entity** | Link to 01_ENTITIES | The related entity |
| **Relationship Type** | Single Select | Type of relationship (e.g., "Account-Contact", "Project-Client") |
| **Workstream** | Single Select | CSM, Personal, Startup, Common |
| **Created Date** | Created Time | When relationship was established |
| **Created By** | Created By | User who created the relationship |
| **Relationship Strength** | Number (1-10) | How critical this relationship is |
| **Active Status** | Checkbox | Whether relationship is currently active |

---

## COMPLETE TABLE INVENTORY (16 Tables)

### Foundation Layer (Common Data)
1. **01_ENTITIES** - Universal entity registry
2. **MASTER_SPINE** - Central relationship registry

### CSM Workspace
3. **02_ACCOUNTS** - Customer accounts
4. **04_CONTACTS** - People/contacts
5. **14_CSM_METRICS** - Health scores and metrics
6. **13_CONTRACTS** - Legal agreements
7. **09_DEALS** - Sales opportunities
8. **10_INVOICES** - Billing records
9. **11_MRR** - Monthly recurring revenue
10. **16_BOOKINGS** - Meetings and QBRs

### Startup Workspace
11. **03_PROJECTS** - Delivery projects
12. **05_CLIENTS** - Revenue-generating clients
13. **08_MILESTONES** - Project checkpoints

### Personal Workspace
14. **15_PERSONAL_FINANCE** - Personal transactions

### Universal Connectors
15. **06_ARTIFACTS** - Documents and files
16. **07_TASKS** - Action items across all workspaces

### Specialized Tables
17. **TASKS_SPINE** - Task relationship registry
18. **CONVERSATIONS** - Communication interactions

---

## DETAILED TABLE RELATIONSHIPS

### 01_ENTITIES (Universal Entity Registry)

**Purpose:** Every meaningful entity in the system gets registered here.

**Relationships:**
- **Bidirectional links to ALL tables** through "Related [Table]" fields:
  - Related Accounts → 02_ACCOUNTS
  - Related Projects → 03_PROJECTS
  - Related Contacts → 04_CONTACTS
  - Related Clients → 05_CLIENTS
  - Related Documents → 06_ARTIFACTS
  - Related Tasks → 07_TASKS
  - Related Milestones → 08_MILESTONES
  - Related Deals → 09_DEALS
  - Related Invoices → 10_INVOICES
  - Related Revenue Records → 11_MRR
  - Related Training → 12_TRAINING_COHORTS
  - Related Contracts → 13_CONTRACTS
  - Related Metrics → 14_CSM_METRICS
  - Related Transactions → 15_PERSONAL_FINANCE
  - Related Meetings → 16_BOOKINGS

- **Spine Connections** → MASTER_SPINE (shows all relationships this entity participates in)

**Formula Fields:**
- `Total Relationships`: `COUNT(Spine Connections)`
- `Relationship Strength Score`: `SUM(Spine Connections → Relationship Strength)`
- `Most Connected Entity`: `MAX(Spine Connections → Target Entity → Total Relationships)`
- `Orphan Status`: `IF(COUNT(Spine Connections) = 0, "Orphaned", "Connected")`
- `Primary Workstream`: `MODE(Spine Connections → Workstream)`

---

### 02_ACCOUNTS (CSM Cornerstone)

**Purpose:** Customer success account management.

**Relationships:**
- **04_CONTACTS** (One-to-Many):
  - Primary Contact
  - Additional Contacts
- **09_DEALS** (One-to-Many): All deals associated with account
- **13_CONTRACTS** (One-to-Many): Active and historical contracts
- **14_CSM_METRICS** (One-to-One): Current health score
- **16_BOOKINGS** (One-to-Many): All meetings and QBRs
- **07_TASKS** (One-to-Many): Account-specific action items
- **06_ARTIFACTS** (One-to-Many): Account documentation
- **10_INVOICES** (One-to-Many): Account billing
- **11_MRR** (One-to-Many): Account revenue
- **MASTER_SPINE**: Through Entity linkage

**Box Folder:** `345499234929` (01_Accounts)

---

### 03_PROJECTS (Startup Delivery Operations)

**Purpose:** Project management and delivery tracking.

**Relationships:**
- **05_CLIENTS** (Many-to-One): The project client
- **04_CONTACTS** (Many-to-Many): Project stakeholders
- **07_TASKS** (One-to-Many): Project deliverables
- **08_MILESTONES** (One-to-Many): Key checkpoints
- **10_INVOICES** (One-to-Many): Project billing
- **06_ARTIFACTS** (One-to-Many): Project documentation
- **09_DEALS** (Many-to-One): Originating sales opportunity
- **MASTER_SPINE**: Project relationship web

**Box Folder:** `345542214914` (04_Product_Development)

---

### 04_CONTACTS (Universal People Registry)

**Purpose:** People across all workspaces.

**Relationships:**
- **02_ACCOUNTS** (Many-to-Many): Account stakeholders
- **05_CLIENTS** (Many-to-Many): Client personnel
- **03_PROJECTS** (Many-to-Many): Project team members
- **09_DEALS** (Many-to-Many): Deal participants
- **16_BOOKINGS** (Many-to-Many): Meeting attendees
- **07_TASKS** (One-to-Many): Person-assigned tasks
- **MASTER_SPINE**: People relationship network

---

### 05_CLIENTS (Startup Revenue Relationships)

**Purpose:** Revenue-generating client relationships.

**Relationships:**
- **03_PROJECTS** (One-to-Many): Active and historical projects
- **04_CONTACTS** (One-to-Many): Client personnel
- **09_DEALS** (One-to-Many): Sales opportunities
- **10_INVOICES** (One-to-Many): All client billing
- **11_MRR** (One-to-Many): Recurring revenue tracking
- **13_CONTRACTS** (One-to-Many): Client agreements
- **06_ARTIFACTS** (One-to-Many): Client files
- **MASTER_SPINE**: Complete client relationship map

---

### 06_ARTIFACTS (Universal Document Connector)

**Purpose:** Documents and files across everything.

**Relationships:**
- **Related To Entity** → 01_ENTITIES (Linked)
- **Document Type** (determines primary relationship)
- **Box URL** (external storage link)
- **MASTER_SPINE**: Document relationship tracking

**Box Integration:**
- All workspace folders accessible
- URL format: `https://app.box.com/folder/[FOLDER_ID]`

---

### 07_TASKS (Universal Action Items)

**Purpose:** Tasks spanning all three workspaces with filtering.

**Relationships:**
- **02_ACCOUNTS** (Many-to-One): CSM tasks
- **03_PROJECTS** (Many-to-One): Startup project tasks
- **09_DEALS** (Many-to-One): Sales tasks
- **01_ENTITIES** (Many-to-One): General task categorization
- **04_CONTACTS** (Many-to-One): Person-specific tasks
- **16_BOOKINGS** (One-to-One): Meeting follow-up tasks
- **TASKS_SPINE**: Task relationship web
- **MASTER_SPINE**: Task relationship tracking

---

### 08_MILESTONES (Project Checkpoints)

**Purpose:** Key project milestones and deliverables.

**Relationships:**
- **03_PROJECTS** (Many-to-One): Parent project
- **07_TASKS** (One-to-Many): Milestone-related tasks
- **MASTER_SPINE**: Milestone relationship tracking

---

### 09_DEALS (Revenue Pipeline)

**Purpose:** Sales opportunities across CSM renewals and new business.

**Relationships:**
- **02_ACCOUNTS** (Many-to-One): For CSM renewal deals
- **05_CLIENTS** (Many-to-One): For new business deals
- **04_CONTACTS** (Many-to-Many): Deal stakeholders
- **13_CONTRACTS** (One-to-One): Resulting contract
- **07_TASKS** (One-to-Many): Deal progression tasks
- **06_ARTIFACTS** (One-to-Many): Proposals and presentations
- **10_INVOICES** (One-to-Many): Deal-related billing
- **MASTER_SPINE**: Deal relationship tracking

---

### 10_INVOICES (Accounts Receivable)

**Purpose:** Billing and payment tracking.

**Relationships:**
- **05_CLIENTS** (Many-to-One): For startup invoices
- **02_ACCOUNTS** (Many-to-One): For CSM invoices
- **03_PROJECTS** (Many-to-One): Project-based billing
- **13_CONTRACTS** (Many-to-One): Contract-based billing
- **09_DEALS** (Many-to-One): Deal fulfillment
- **06_ARTIFACTS** (One-to-One): Invoice PDF in Box
- **11_MRR** (Many-to-One): Revenue recognition
- **MASTER_SPINE**: Payment relationship tracking

---

### 11_MRR (Recurring Revenue Analytics)

**Purpose:** Monthly recurring revenue tracking and analytics.

**Relationships:**
- **05_CLIENTS** (Many-to-One): Revenue attribution
- **02_ACCOUNTS** (Many-to-One): CSM revenue attribution
- **10_INVOICES** (One-to-Many): Revenue realization
- **13_CONTRACTS** (Many-to-One): Contract terms
- **MASTER_SPINE**: Revenue relationship mapping

---

### 13_CONTRACTS (Legal Agreements)

**Purpose:** Contract management and lifecycle tracking.

**Relationships:**
- **02_ACCOUNTS** (Many-to-One): The contracting account
- **09_DEALS** (One-to-One): The originating deal
- **10_INVOICES** (One-to-Many): Billing under this contract
- **06_ARTIFACTS** (One-to-Many): Signed documents
- **07_TASKS** (One-to-Many): Renewal and amendment tasks
- **MASTER_SPINE**: Contract lifecycle tracking

**Box Folder:** `345541657556` (07_Legal_Compliance)

---

### 14_CSM_METRICS (Health Pulse)

**Purpose:** Customer health scores and metrics.

**Relationships:**
- **02_ACCOUNTS** (One-to-One): The account being measured
- **07_TASKS** (One-to-Many): Health improvement actions
- **09_DEALS** (One-to-Many): Renewal opportunities
- **13_CONTRACTS** (One-to-One): Current contract terms
- **16_BOOKINGS** (One-to-Many): Touch point tracking
- **MASTER_SPINE**: Historical metric snapshots

**Box Folder:** `345544343798` (03_Health_Scores)

---

### 15_PERSONAL_FINANCE (Personal Transactions)

**Purpose:** Personal financial tracking.

**Relationships:**
- **01_ENTITIES** (Many-to-One): Transaction categorization
- **06_ARTIFACTS** (One-to-Many): Receipt storage
- **07_TASKS** (One-to-Many): Financial action items
- **MASTER_SPINE**: Financial relationship tracking

**Box Folder:** `345606632937` (01_Finance)

---

### 16_BOOKINGS (Calendar Management)

**Purpose:** Meetings and calendar items across workspaces.

**Relationships:**
- **02_ACCOUNTS** (Many-to-One): Customer meetings
- **05_CLIENTS** (Many-to-One): Client meetings
- **04_CONTACTS** (Many-to-Many): Meeting participants
- **07_TASKS** (One-to-Many): Meeting action items
- **03_PROJECTS** (Many-to-One): Project meetings
- **MASTER_SPINE**: Meeting relationship tracking

**Box Folders:**
- QBRs: `345545303877` (05_QBRs)
- Meeting Notes: `345546633109` (04_Meeting_Notes)

---

## TASKS_SPINE TABLE STRUCTURE

### Purpose
Specialized relationship registry for task-related connections, operating alongside or within the Master_Spine architecture.

### Core Fields

| Field Name | Type | Description |
|------------|------|-------------|
| **spine_id** | Text | Primary Key (spine_000001, spine_000002, etc.) |
| **conversation_id** | Link to CONVERSATIONS | Links to Conversations.Name (UUID) |
| **task_id** | Text | Generated task ID (tsk_conv_001_1) when tasks created |
| **entity_id** | Text | Entity ID (ent_conv_001) - auto-created for each conversation |
| **workstream** | Single Select | CSM, Personal, Startup, FlowTrix, ai |
| **date** | Date | Conversation date (YYYY-MM-DD) |
| **status** | Single Select | Todo, Done, Open, Completed |
| **priority** | Single Select | High, Medium, Low |
| **conversation_context** | Long Text | First ~200 chars of conversation |
| **task_title** | Text | Task description when action items identified |
| **has_box_url** | Checkbox | Whether Box storage links exist |
| **has_source_url** | Checkbox | External reference availability |
| **platform** | Single Select | ChatGPT, Claude, Email, Meeting, Slack |
| **linked_entities** | Text | Cross-entity references |
| **linked_tasks** | Text | Task interdependencies (pipe-separated) |
| **linked_artifacts** | Text | Document associations |
| **client_id** | Text | Client attribution |
| **project_id** | Text | Project context |
| **account_id** | Text | Account relationships |
| **artifact_id** | Text | Specific artifact linkages |
| **Action Item Synthesis (AI)** | Long Text | AI-generated analysis of actionable items |
| **AI Workstream Processor** | Text | Automated workstream classification |
| **box_link** | URL | Box storage URLs when documents associated |
| **box_folder_id** | Text | Box folder ID for direct API integration |

### Relationships

**Primary Link:**
- `conversation_id` → `CONVERSATIONS.Name` (One-to-Many: One conversation can have multiple spine entries)

**Secondary Links:**
- `entity_id` → `01_ENTITIES` (via entity registry)
- `task_id` → `07_TASKS` (when tasks generated)
- `client_id` → `05_CLIENTS`
- `project_id` → `03_PROJECTS`
- `account_id` → `02_ACCOUNTS`
- `artifact_id` → `06_ARTIFACTS`

---

## CONVERSATIONS TABLE STRUCTURE

### Purpose
Captures communication interactions (ChatGPT, Claude, Email, Meetings, Slack) and serves as the source for task generation.

### Core Fields

| Field Name | Type | Description |
|------------|------|-------------|
| **Name** | Text (UUID) | Primary Key (68xxxxxx-xxxx-8xxx-xxxx-xxxxxxxxxxxx) |
| **Notes** | Text | Conversation date in YYYY-MM-DD format |
| **Assignee** | Single Select | Conversation owner |
| **Status** | Single Select | Open, Processing, Completed, Archived, Flagged |
| **Attachments** | Attachment | Associated files |
| **Attachment Summary** | Text | Document descriptions |

### Calculated Fields (via Lookups/Rollups from TASKS_SPINE)

| Field Name | Type | Formula/Logic |
|------------|------|--------------|
| **Related Spine Entries** | Link to TASKS_SPINE | `WHERE TASKS_SPINE.conversation_id = CONVERSATIONS.Name` |
| **Total Tasks Generated** | Rollup | `COUNTA(Related Spine Entries → task_id)` (counts non-empty) |
| **Workstream** | Lookup | `Related Spine Entries → workstream` |
| **Action Items Identified** | Lookup | `Related Spine Entries → Action Item Synthesis (AI)` |
| **Days Since Conversation** | Formula | `DATETIME_DIFF(TODAY(), DATEPARSE(Notes, 'YYYY-MM-DD'), 'days')` |
| **Generated Tasks?** | Formula | `IF({Total Tasks Generated} > 0, "✅ Yes", "❌ No")` |
| **Open Tasks Remaining** | Rollup | `COUNTALL(Related Spine Entries WHERE status = "Todo" OR status = "Open")` |
| **Highest Priority** | Rollup | `MAX(Related Spine Entries → priority)` (with High > Medium > Low logic) |

### Relationships

**Primary Link:**
- `Name` ← `TASKS_SPINE.conversation_id` (One-to-Many: One conversation can generate multiple spine entries/tasks)

**Usage Pattern:**
1. Conversation created → UUID generated
2. AI analyzes conversation → Creates TASKS_SPINE entry
3. If action items found → Task(s) generated
4. Entity automatically created (ent_[conversation_UUID])

---

## RELATIONSHIP MAPPING: TASKS_SPINE ↔ CONVERSATIONS

### Direct Linkage

```
CONVERSATIONS.Name (UUID)
    ↓ (One-to-Many)
TASKS_SPINE.conversation_id
```

**Formula in Airtable:**
- In TASKS_SPINE: Link field → `WHERE conversation_id = CONVERSATIONS.Name`
- In CONVERSATIONS: Auto-generated reverse lookup → "Related Spine Entries"

### Entity Propagation Pattern

```
CONVERSATIONS (Name: conv_001)
    ↓
TASKS_SPINE (entity_id: ent_conv_001)
    ↓
01_ENTITIES (Entity record created automatically)
```

**Every conversation automatically creates an entity record** using format `ent_[conversation_UUID]`.

### Task Generation Flow

```
CONVERSATIONS (Name: conv_001)
    ↓
AI Analysis → Action Item Synthesis
    ↓
TASKS_SPINE (task_id: tsk_conv_001_1, tsk_conv_001_2, ...)
    ↓
07_TASKS (Full task records created)
```

**Task Generation Logic:**
- Only generates tasks when Action Item Synthesis contains numbered items
- Task ID format: `tsk_[conversation_UUID]_[sequential_number]`
- ~3.5% of conversations generate tasks (based on sample data)

---

## BOX FOLDER INTEGRATION MAPPING

### Root Workspaces

| Workspace | Box Folder ID | Box URL |
|-----------|---------------|---------|
| Common Data | 345494807529 | `https://app.box.com/folder/345494807529` |
| CSM Workspace | 345493389131 | `https://app.box.com/folder/345493389131` |
| Personal Workspace | 345493082109 | `https://app.box.com/folder/345493082109` |
| Startup Workspace | 345496019345 | `https://app.box.com/folder/345496019345` |

### Workstream → Box Folder Mapping

| Workstream | Box Folder | Folder ID | Use Case |
|------------|------------|-----------|----------|
| **CSM** | Renewals | 345546231796 | Renewal proposals, contracts |
| **CSM** | QBRs | 345545303877 | Quarterly business reviews |
| **CSM** | Health Scores | 345544343798 | Health score dashboards |
| **CSM** | Meeting Notes | 345546633109 | Account meeting notes |
| **Personal** | Finance | 345606632937 | Personal budget, transactions |
| **Personal** | Health_Fitness | 345604350592 | Health-related documents |
| **Startup** | Fundraising | 345543107955 | Investor decks, pitches |
| **Startup** | Financial Models | 345543338128 | Financial projections |
| **Startup** | Legal Compliance | 345541657556 | Contracts, legal docs |
| **FlowTrix** | System Documentation | 345494999692 | Technical docs, API specs |

### Box Integration Fields

**In TASKS_SPINE:**
- `box_folder_id`: Text field storing folder ID
- `box_link`: URL field (formula: `IF({box_folder_id}, CONCATENATE("https://app.box.com/folder/", {box_folder_id}), "")`)
- `has_box_url`: Checkbox indicating Box integration

**In 06_ARTIFACTS:**
- `Box URL`: Direct link to document
- `Box Folder ID`: For folder-level organization

---

## PRACTICAL USAGE PATTERNS

### Pattern 1: Account Creation with Spine Auto-Registration

When creating an Account in CSM workspace:
1. Account record created → 02_ACCOUNTS
2. Entity record created → 01_ENTITIES
3. MASTER_SPINE entries auto-created:
   - Account → Primary Contact
   - Account → Assigned CSM Owner
   - Account → Current Contract
   - Account → Active Health Metrics
4. **Result:** Four spine entries showing complete account context

### Pattern 2: Project Creation with Relationship Web

When adding a Project in Startup workspace:
1. Project record created → 03_PROJECTS
2. MASTER_SPINE links created:
   - Project → Client
   - Project → Assigned Contacts
   - Project → Originating Deal
   - Project → Related Invoices
   - Project → Project Artifacts
3. **Result:** Traceable project history across entire operation

### Pattern 3: Conversation → Task Generation

When a ChatGPT conversation occurs:
1. Conversation record created → CONVERSATIONS (UUID: conv_001)
2. AI analyzes → TASKS_SPINE entry created:
   - `conversation_id`: conv_001
   - `entity_id`: ent_conv_001 (auto-created)
   - `workstream`: Classified (CSM/Personal/Startup/FlowTrix/ai)
3. If action items found:
   - Tasks generated → `task_id`: tsk_conv_001_1, tsk_conv_001_2
   - Full task records → 07_TASKS
4. **Result:** Traceable conversation → task → entity relationship

### Pattern 4: Personal Finance Transaction Linking

Personal Finance transaction linking to Entities:
- Transaction → Entity (e.g., "Restaurant XYZ")
- Entity → MASTER_SPINE → Related Entities
- **Query:** "All dining expenses at restaurants tagged as business-related"
- **Result:** Pattern analysis through spine relationships

---

## DATA INTEGRITY THROUGH THE SPINE

### Audit Trail

The spine serves as your audit trail:
- **Broken Links Audit View (CD-17):** Monitors spine entries where target records no longer exist
- **Orphaned Records View (CD-2):** Identifies entities with zero spine connections
- **Historical Preservation:** When relationships break or entities deleted, spine maintains historical record

### Relationship Validation

**Formula Fields for Validation:**

**In 01_ENTITIES:**
- `Orphan Status`: `IF(COUNT(Spine Connections) = 0, "Orphaned", "Connected")`
- `Total Relationships`: `COUNT(Spine Connections)`
- `Relationship Strength Score`: `SUM(Spine Connections → Relationship Strength)`

**In CONVERSATIONS:**
- `Generated Tasks?`: `IF({Total Tasks Generated} > 0, "✅ Yes", "❌ No")`
- `Open Tasks Remaining`: Shows follow-through status

---

## INTEGRATION ARCHITECTURE SUMMARY

```
┌─────────────────────────────────────────────────────────────┐
│                    MASTER_SPINE                             │
│         (Central Relationship Registry)                     │
└──────────────┬──────────────────────────────────────────────┘
               │
       ┌───────┴───────┐
       │               │
┌──────▼──────┐  ┌─────▼──────┐
│ 01_ENTITIES │  │ TASKS_SPINE│
│ (Universal) │  │ (Task-Specific)│
└──────┬──────┘  └─────┬──────┘
       │               │
       │               │
┌──────▼──────────────────────────────────────────────────────┐
│                    ALL OPERATIONAL TABLES                    │
│  02_ACCOUNTS │ 03_PROJECTS │ 04_CONTACTS │ 05_CLIENTS │ ... │
│  06_ARTIFACTS│ 07_TASKS │ 08_MILESTONES │ 09_DEALS │ ... │
│  10_INVOICES│ 11_MRR │ 13_CONTRACTS │ 14_CSM_METRICS │ ... │
│  15_PERSONAL_FINANCE │ 16_BOOKINGS │ CONVERSATIONS │ ... │
└──────────────────────────────────────────────────────────────┘
       │
       │
┌──────▼──────┐
│  BOX STORAGE│
│ (Document   │
│  Repository) │
└─────────────┘
```

---

## KEY RELATIONSHIP RULES

1. **Every Entity Has a Spine Connection**
   - No orphaned entities
   - Every meaningful relationship tracked

2. **Conversations Auto-Create Entities**
   - Format: `ent_[conversation_UUID]`
   - Ensures every conversation is trackable

3. **Tasks Link Through Spine**
   - Tasks can link to multiple entities
   - Task dependencies tracked via `linked_tasks`
   - Workstream filtering enables single-workspace architecture

4. **Box Integration at Multiple Levels**
   - Artifacts table → Box documents
   - Tasks_Spine → Box folders (by workstream)
   - Account/Project folders → Organized storage

5. **Workstream Separation Within Unified Tables**
   - Single workspace architecture
   - Workstream field enables logical separation
   - Views and dashboards filter by workstream

---

## QUICK REFERENCE: COMMON RELATIONSHIP QUERIES

### Find All Relationships for an Account
```
Filter: MASTER_SPINE WHERE Source Entity = [Account Entity] OR Target Entity = [Account Entity]
```

### Find All Tasks from a Conversation
```
Lookup: CONVERSATIONS → Related Spine Entries → Filter WHERE task_id IS NOT EMPTY
```

### Find Orphaned Entities
```
Filter: 01_ENTITIES WHERE COUNT(Spine Connections) = 0
```

### Find High-Priority Open Tasks from Conversations
```
Filter: TASKS_SPINE WHERE status = "Todo" AND priority = "High" AND task_id IS NOT EMPTY
```

### Find All CSM-Related Conversations
```
Filter: CONVERSATIONS WHERE Workstream = "CSM" OR Workstream contains "CSM"
```

### Find Box Documents for a Project
```
Filter: 06_ARTIFACTS WHERE Related To Entity → Related Projects = [Project]
```

---

**This architecture ensures that nothing in your system exists in a vacuum. Every meaningful piece of data connects to the broader context through the spine, making your entire operation traceable, reportable, and analytically rich.**
