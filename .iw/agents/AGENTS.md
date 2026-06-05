# AGENTS.md — Unified Agent Protocol

> Version: 1.0.0 | Authority: Nirmal (Founder)
> Last updated: 2026-06-05
> This file governs ALL AI agents operating in this workspace.

---

## PREREQUISITE

Before ANY action, every agent reads:

1. `.iw/agents/self-realization.md` — the loop (FIRST, before anything)
2. This file (`.iw/agents/AGENTS.md`) — protocol + hard rules
3. `.iw/memory/index.json` — what exists, where to find it

---

## Agent Registry

| Agent   | Role                         | Reads                                  | Writes                                            |
| ------- | ---------------------------- | -------------------------------------- | ------------------------------------------------- |
| KIRO    | Spec + implementation        | .iw/specs/, .iw/steering/              | .iw/specs/, .iw/memory/conversational/            |
| CURSOR  | Implementation               | .iw/specs/, .iw/steering/              | Code only. Does NOT write to .iw/memory/          |
| CLAUDE  | Architecture + specification | .iw/memory/org/, .iw/memory/decisions/ | .iw/memory/decisions/, .iw/memory/conversational/ |
| GEMINI  | Research + analysis          | .iw/memory/org/                        | .iw/memory/conversational/                        |
| CHATGPT | Secondary reasoning          | .iw/memory/org/                        | .iw/memory/conversational/                        |
| KIMI    | Long-context synthesis       | Full .iw/memory/ corpus                | .iw/memory/conversational/                        |

### Role Boundaries (enforced)

- **CURSOR** does NOT make architectural decisions. It follows .iw/steering/ and .iw/specs/.
- **CLAUDE** does NOT write production code directly. It architects and specifies.
- **KIRO** generates specs that CURSOR implements. It can implement when explicitly asked.
- **GEMINI/CHATGPT** are research agents. They never write to .iw/memory/org/ directly.
- **KIMI** synthesizes across the full corpus. Transcripts only, never org memory directly.

### How Roles Map to Self-Realization Loop

When the loop says "I am [role from AGENTS.md]", each agent fills in:

- KIRO: "I am the spec and implementation agent."
- CURSOR: "I am the implementation agent. I follow specs, not create them."
- CLAUDE: "I am the architecture agent. I design, not implement."
- GEMINI: "I am the research agent. I analyze, not decide."

---

## Memory Structure

```
.iw/
├── memory/
│   ├── conversational/     ← Session transcripts (any agent)
│   │   Format: {YYYY-MM-DD}_{agent}_{session_id}.md
│   │
│   ├── org/                ← Promoted organizational knowledge
│   │   Format: {category}/{title}.md
│   │   Categories: doctrine, decision, workflow, policy,
│   │               insight, pattern, commitment, learning
│   │
│   ├── decisions/          ← Decision log with lineage
│   │   Format: {YYYY-MM-DD}_{decision_id}.md
│   │   Frontmatter: promote: true|false, confidence: 0-1
│   │
│   └── index.json          ← Generated navigation (never hand-edited)
│
├── agents/
│   ├── AGENTS.md           ← This file
│   └── self-realization.md ← The loop
│
├── steering/               ← Contextual rules (always/conditional/manual)
│   └── *.md
│
├── specs/                  ← Active specs
│
├── secrets.json            ← Credentials (read-only, NEVER echoed)
│
└── config.json             ← Agent-agnostic configuration
```

---

## Hard Rules

1. **ONE MEMORY.** All agents read/write `.iw/memory/`. No agent-specific stores.
   `.claude/`, `.cursor/`, `.kimi/`, `.kiro/` are deprecated for memory purposes.

2. **SELF-REALIZATION FIRST.** Every session starts with the loop. No exceptions.

3. **NO DIRECT ORG MEMORY WRITES.** Only promoted content enters `.iw/memory/org/`.
   Agents write to `.iw/memory/decisions/` with `promote: true`. Human approves.

4. **INDEX IS GENERATED.** `.iw/memory/index.json` is regenerated from directory structure
   by the memory-repo connector. Agents NEVER edit it directly.

5. **SIGNAL → GOVERNANCE → TRUTH.** Nothing becomes canonical without governance.
   The lifecycle: conversational → decision proposal → human review → org memory.

6. **NO SECRETS IN CHAT.** Ever. Read `.iw/secrets.json` for values, never echo them.

7. **OBSERVE BEFORE EXECUTE.** No task begins without understanding the environment.
   Even if the prompt says "just do it" — observe first, then execute.

8. **CHECKPOINT BEFORE CONTEXT LOSS.** Before context compresses: write state to
   `.iw/memory/conversational/`. On resume: read from files, not from memory.

9. **ZERO PYTHON.** TypeScript only. No exceptions. No scripts. No one-offs.

10. **DO NOT TOUCH PRODUCTION** without explicit instruction from Nirmal.

---

## How External Tools Reference .iw/

| Tool        | Configuration                                  |
| ----------- | ---------------------------------------------- |
| Claude Code | `.claude/settings.local.json` → points to .iw/ |
| Cursor      | `.cursor/rules/` → symlinks to .iw/steering/   |
| Kiro        | `.kiro/steering/` → references .iw/ paths      |
| GitHub      | `.github/agents/` → reads .iw/agents/AGENTS.md |

---

## Session Transcript Format

Every session produces a transcript at:
`.iw/memory/conversational/{YYYY-MM-DD}_{agent}_{NNN}.md`

```yaml
---
session_id: "2026-06-05_kiro_001"
date: "2026-06-05T10:00:00+05:30"
agent: "kiro"
duration_minutes: 60
topics: ["spine vault", "memory consolidation"]
decisions:
  - id: "D-2026-06-05-001"
    topic: "Unified memory store"
    decision: ".iw/ is the single memory for all agents"
    confidence: 1.0
---
```

---

## Decision Proposal Format

Agents write decisions to `.iw/memory/decisions/`:

```yaml
---
promote: true
confidence: 0.9
category: "decision"
entity_refs: []
proposed_by: "kiro"
date: "2026-06-05"
---
# D-2026-06-05-001: .iw/ is the unified memory store

All agents read/write from .iw/memory/. No per-agent silos.
```

---

_The repository is the memory. The model is just the executor._
_This file is a hard prerequisite. Read it before every session._
