# AI Memory Protocol — IntegrateWise

> This file governs how ALL AI agents (Kimi 2.5, 2.6, future versions, external APIs) interact with the persistent memory system.

## Core Principle

**The repository is the memory.** Not the model. Not the session. Not the context window.

Any AI entering this system must:
1. Read `.kimi/memory.md` first (pointer layer)
2. Read `.kimi/memory-index/index.json` second (navigation)
3. Read relevant transcripts from `.kimi/transcripts/` as needed
4. Write a transcript at the end of every session
5. Update the index and memory file

## Directory Structure

```
.kimi/
├── memory.md              # Pointer layer — what exists, where to find it
├── memory-index/
│   ├── index.json         # Master index — searchable metadata for all transcripts
│   ├── topics/            # Topic-based knowledge extracts (auto-generated)
│   └── decisions/         # Decision log with rationale and reversibility
├── transcripts/           # Raw conversation transcripts
│   └── YYYY-MM-DD_session_NNN.md
└── AGENTS.md              # This file — the protocol
```

## Transcript Schema

Every session MUST produce a transcript file:

### Filename
`YYYY-MM-DD_session_NNN.md`

- `NNN` is auto-incremented per day
- Example: `2026-05-17_session_001.md`

### Frontmatter

```yaml
---
session_id: "2026-05-17_session_001"
date: "2026-05-17T14:30:00+05:30"
model: "kimi-2.6"
interface: "cli"
agent_id: "nirmal-integratewise"
duration_minutes: 120
topics:
  - "Phase 3 SDAI panels"
  - "Connector tile architecture"
  - "BYOT product strategy discussion"
decisions:
  - id: "D2026-05-17-001"
    topic: "RBAC role mapping"
    decision: "DB enums stay canonical (practitioner/readonly). Projection layer maps to FE roles."
    rationale: "Separation of storage semantics from UX semantics. Future-proof."
    reversible: false
    files_affected:
      - "apps/web/src/lib/projection/rbac-projection.ts"
rejected_ideas:
  - idea: "Rename DB enum practitioner → member"
    reason: "Tightly couples storage to UX. Breaks projection doctrine."
    discussed_by: "nirmal"
emotional_context:
  - "User emphasized 'additive only' — fears architecture disruption"
  - "User tested honesty by asking about drift"
  - "User wants permanent twin, not session-based assistant"
outstanding_questions:
  - "How to persist conversational memory across AI versions?"
next_session_hint: "Build schema-mapping-preview.tsx + wire SDAI panels into BizOpsWorkbench"
---
```

### Body Format

```markdown
# Session 2026-05-17

## Context Entry
[What the AI knew at start of session — memory state, open tasks]

## Conversation

### Turn 1
**User:** [exact user message]
**AI:** [exact AI response summary — not full text, just key actions/decisions]

### Turn 2
**User:** [exact user message]
**AI:** [exact AI response summary]

## Actions Taken
- [File created/modified]
- [Decision formalized]
- [Architecture change]

## Knowledge Extracted
- [New pattern discovered]
- [Constraint identified]
- [User preference stated]

## Session End State
- [What was completed]
- [What remains open]
- [What changed in the system]
```

## Memory Index Protocol

### `memory-index/index.json`

This is the **searchable navigation layer**. Any AI reads this first to find relevant transcripts.

```json
{
  "version": "1.0",
  "last_updated": "2026-05-17T14:30:00+05:30",
  "total_sessions": 47,
  "total_decisions": 23,
  "topics": {
    "architecture": {
      "transcript_ids": ["2026-05-10_001", "2026-05-11_002"],
      "decision_ids": ["D2026-05-10-001", "D2026-05-11-003"],
      "last_discussed": "2026-05-17"
    },
    "rbac": {
      "transcript_ids": ["2026-05-17_001"],
      "decision_ids": ["D2026-05-17-001"],
      "last_discussed": "2026-05-17"
    }
  },
  "decisions": {
    "D2026-05-17-001": {
      "date": "2026-05-17",
      "topic": "RBAC role mapping",
      "summary": "DB enums stay canonical. Projection layer maps.",
      "reversible": false,
      "transcript_id": "2026-05-17_001",
      "status": "active"
    }
  },
  "user_preferences": {
    "honesty": "High — user tests for drift acknowledgment",
    "architecture_parity": "Must not disrupt existing architecture",
    "naming_matters": "Good names shape team thinking",
    "continuity_fear": "ICU episode drives continuity obsession"
  }
}
```

## Reading Protocol (Entry Sequence)

When ANY AI enters this system:

```
1. Read AGENTS.md (this file) — understand the protocol
2. Read .kimi/memory.md — get current state pointers
3. Read .kimi/memory-index/index.json — find relevant past context
4. Read specific transcripts ONLY if needed (don't read all 47)
5. Read code/docs referenced in memory
6. BEGIN WORK
```

## Writing Protocol (Exit Sequence)

When ANY AI finishes a session:

```
1. Write transcript to .kimi/transcripts/YYYY-MM-DD_session_NNN.md
2. Update .kimi/memory-index/index.json
   - Add transcript_id to relevant topics
   - Add any new decisions
   - Update user_preferences if discovered
3. Update .kimi/memory.md if architectural state changed
4. DO NOT modify code files unless explicitly asked
```

## Cross-Model Compatibility

This protocol is **model-agnostic**:

- Kimi 2.5 reads the same files as Kimi 2.6
- GPT-4 can read these files
- Claude can read these files
- Any API-connected agent can read these files

**The memory is in the repo. Not in the model weights. Not in the context window.**

## Versioning

- Protocol version: `1.0`
- If this file changes, increment version and document change in decisions/
- Old transcripts remain valid — they are historical records

---

*This protocol makes the AI memory durable, searchable, and model-agnostic.*
*The repository is the memory. The model is just the executor.*
