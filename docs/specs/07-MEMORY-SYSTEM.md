# 07: Memory System

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The **Memory System** is the multi-layer learning pipeline for IntegrateWise. It captures what the Twin learns from observations, decisions, and outcomes—from short-term conversation context to long-term patterns and preferences.

---

## 1. Responsibilities

The Memory System owns:

- **Conversation Memory** (short-term): Current chat thread + user intent
- **Session Memory** (medium-term): User actions across a workday
- **Semantic Memory** (long-term): Patterns, preferences, domain knowledge
- **Episodic Memory**: Critical events and outcomes
- **Metadata Indexing**: Efficient retrieval by time, type, entity, confidence
- **Decay & Refresh**: Aging old memories, prioritizing recent signals

---

## 2. Memory Layers

### Layer 1: Conversation Context (minutes)
```json
{
  "id": "mem_conv-001",
  "type": "conversation",
  "conversationId": "conv_abc123",
  "content": {
    "messages": [
      { "role": "user", "text": "...", "timestamp": "..." },
      { "role": "twin", "text": "...", "timestamp": "..." }
    ],
    "currentIntent": "close_deal",
    "metadata": { "entities_mentioned": ["ent_deal123"] }
  },
  "weight": 1.0,
  "createdAt": "2024-07-05T12:00:00Z",
  "expiresAt": "2024-07-05T12:30:00Z"
}
```

### Layer 2: Session Memory (hours)
```json
{
  "id": "mem_session-001",
  "type": "session",
  "userId": "usr_alice@acme.com",
  "content": {
    "actions_taken": ["approved_deal", "created_task"],
    "entities_interacted": ["ent_deal123", "ent_contact456"],
    "decisions_made": [
      { "capability": "cap_close-deal", "outcome": "success", "timestamp": "..." }
    ]
  },
  "weight": 0.8,
  "createdAt": "2024-07-05T09:00:00Z",
  "expiresAt": "2024-07-05T17:00:00Z"
}
```

### Layer 3: Semantic Memory (weeks/months)
```json
{
  "id": "mem_pattern-001",
  "type": "semantic",
  "pattern": "high_velocity_deals_close_faster",
  "evidence": [
    { "entity": "ent_deal123", "outcome": "closed", "velocity": "high" },
    { "entity": "ent_deal456", "outcome": "closed", "velocity": "high" }
  ],
  "confidence": 0.87,
  "weight": 0.6,
  "createdAt": "2024-06-01T00:00:00Z",
  "lastValidatedAt": "2024-07-05T12:00:00Z"
}
```

### Layer 4: Episodic Memory (critical events)
```json
{
  "id": "mem_episode-001",
  "type": "episodic",
  "event": "major_deal_lost",
  "content": {
    "dealId": "ent_deal789",
    "reason": "competitor_won",
    "competitors": ["CompetitorX"],
    "learnings": ["..."]
  },
  "weight": 0.95,
  "createdAt": "2024-07-04T14:30:00Z"
}
```

---

## 3. Inputs & Outputs

### Inputs
- **Twin Observations** (entity state, signals)
- **Twin Decisions** (chosen Capability + reasoning)
- **Twin Executions** (action outcome + logs)
- **User Feedback** (thumbs up/down, corrections)
- **External Events** (Connector pushes, timeline updates)

### Outputs
- **Retrieval Results** (ranked memories via similarity search)
- **Pattern Insights** (confidence-scored patterns)
- **Preference Suggestions** (predicted user intent)
- **Learning Decay** (memory freshness scores)

---

## 4. Events (External)

- `memory.observation_recorded` → Twin
- `memory.pattern_detected` → Signal Engine
- `memory.preference_learned` → Capability Fabric
- `memory.high_confidence_insight` → Analytics

---

## 5. APIs

```
POST /memory/{twinId}/record
  input: { type: "conversation|session|semantic|episodic", content: {...}, confidence?: 0.0-1.0 }
  output: { memory_id, stored: true }

POST /memory/{twinId}/retrieve
  input: { query: "...", context?: "entity_id", limit?: 10, age_filter?: "recent|all" }
  output: { memories: [{id, type, content, weight, confidence}...], total: N }

POST /memory/{twinId}/feedback
  input: { memory_id, feedback: "helpful|irrelevant|incorrect", correction?: "..." }
  output: { memory_updated: true, weight_adjusted: 0.X }

GET /memory/{twinId}/patterns
  input: { filter?: "high_confidence|recent|entity_id" }
  output: { patterns: [{pattern, confidence, evidence_count, last_validated}...] }

DELETE /memory/{twinId}/{memory_id}
  output: { deleted: true }
```

---

## 6. State Transitions

```
[NEW] --confidence_update--> [ACTIVE]
[ACTIVE] --positive_feedback--> [REINFORCED]
[ACTIVE] --negative_feedback--> [DEGRADED]
[ACTIVE] --time_decay--> [STALE]
[REINFORCED] --age_threshold--> [ARCHIVE]
[DEGRADED] --confidence < threshold--> [DISCARD]
[STALE] --age_threshold--> [ARCHIVE]
```

---

## 7. Vector Storage (Semantic Search)

```
Every memory layer supports semantic similarity search via embeddings:

embedding = EMBED(memory.content)
storage: Vector DB (e.g., Pinecone, Weaviate, Supabase pgvector)
retrieval: SIMILARITY_SEARCH(query_embedding, K=10, threshold=0.75)
```

---

## 8. Failure Handling

- **Vector DB Down**: Fall back to keyword search on metadata
- **Memory Corruption**: Replay from timeline + Spine audit log
- **Embedding Service Timeout**: Cache last-known embeddings, skip freshness
- **Decay Miscalculation**: Rescan memory weights weekly

---

## Cross-References

- **[Twin Runtime](06-TWIN-RUNTIME.md)**: Consumer of Memory
- **[Spine](02-OPERATIONAL-SPINE.md)**: Source of truth for replay
- **[Signal Engine](10-SIGNAL-ENGINE.md)**: Pattern detection
