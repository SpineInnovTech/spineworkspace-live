# Document Triage Agent

**Purpose**: Intelligently triage, enhance, and preserve documentation using evolutionary memory principles.

## Workflow

```
spineworkspace-live/docs (WIP)
    ↓ Weekly commits
Document Triage Agent
    ↓
Duplicate Detection → Content Enhancement → Decision Tracking
    ↓
spineworkspace-docs-wiki (Production)
    ↓
Mintlify Deployment
    ↓
docs.spineworkspace.com
```

## Architecture

### Core Principles

1. **Evolutionary Memory Preservation** - Key decisions replace/enhance old ones, not consolidation
2. **Duplicate Detection** - Identify and ignore redundant content
3. **Intelligent Enhancement** - Enhance existing docs with new insights
4. **Bookkeeping Model** - Track evolution of decisions over time

### Components

```
docs-triage-agent/
├── core/
│   ├── triage-agent.ts        # Main triage logic
│   ├── duplicate-detector.ts   # Similarity detection
│   ├── content-enhancer.ts     # Enhancement logic
│   └── memory-preservation.ts  # Evolution tracking
├── database/
│   ├── schema.sql              # Neon database schema
│   └── repositories.ts         # Database access layer
├── integrations/
│   ├── github-sync.ts          # GitHub sync between repos
│   └── neon-client.ts          # Neon database client
└── src/
    └── cli.ts                 # CLI interface
```

## Database Schema (Neon)

```sql
-- Documents table
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_hash TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    source_repo TEXT NOT NULL,
    source_path TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_duplicate BOOLEAN DEFAULT FALSE,
    duplicate_of UUID REFERENCES documents(id),
    enhancement_of UUID REFERENCES documents(id),
    decision_version INTEGER DEFAULT 1
);

-- Document embeddings for similarity search
CREATE TABLE document_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    embedding VECTOR(1536),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Evolution tracking
CREATE TABLE document_evolution (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    previous_version_id UUID REFERENCES documents(id),
    change_type TEXT NOT NULL, -- 'enhancement', 'replacement', 'new'
    change_summary TEXT,
    changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Decision tracking
CREATE TABLE decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    decision_key TEXT UNIQUE NOT NULL,
    current_value TEXT NOT NULL,
    document_id UUID REFERENCES documents(id),
    version INTEGER DEFAULT 1,
    first_seen_at TIMESTAMPTZ DEFAULT NOW(),
    last_updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Triage Workflow

### 1. Intake

- Receive new document from `spineworkspace-live/docs` (WIP)
- Extract metadata (title, content, source)
- Generate content hash for deduplication

### 2. Duplicate Detection

- Check for exact hash matches
- Use vector embeddings for semantic similarity
- Threshold: >0.95 similarity = duplicate

### 3. Content Analysis

- Extract key decisions and assertions
- Compare with existing decisions database
- Identify enhancement opportunities

### 4. Intelligent Processing

- **If duplicate**: Mark as duplicate, reference original
- **If enhancement**: Update existing doc, track evolution
- **If new decision**: Create new entry, track version
- **If replacement**: Replace old decision, preserve history

### 5. Sync to Production

- Approved changes sync to `spineworkspace-docs`
- Trigger Mintlify deployment
- Update evolutionary memory

## Usage

```bash
# Run triage on new content
npm run triage -- --source spineworkspace-live/docs

# Sync to production
npm run sync -- --target spineworkspace-docs

# View evolution history
npm run history -- --decision-key "spine-architecture"
```

## Configuration

```json
{
  "similarityThreshold": 0.95,
  "enhancementThreshold": 0.85,
  "sources": {
    "wip": "spineworkspace-live/docs",
    "production": "spineworkspace-docs"
  },
  "neon": {
    "connectionString": process.env.NEON_DATABASE_URL
  }
}
```

## Next Steps

1. Set up Neon database
2. Implement core triage logic
3. Create GitHub sync integration
4. Build duplicate detection
5. Implement evolutionary memory system
