# Triage Bot & Book of Projects Specification

> **Status:** Active
> **Context:** Governs the ingestion of institutional knowledge (Decisions, Commitments, Learnings, Episodes) into the Book of Projects (`memory.org_memory`).

## 1. The Core Principle: Spine vs. Book of Projects

IntegrateWise maintains a strict architectural boundary between operational truth and institutional memory:

- **The Spine (Operational Truth):** What the business knows about the world right now. Mutable, continuous, flat entities (Accounts, Deals, Tasks).
- **The Book of Projects (Institutional Memory):** What the business knows about itself. Append-only, episodic, versioned graphs of knowledge (Decisions, Learnings, Episodes).

### Conflation is a System-Level Failure
Putting Decisions/Learnings into the Spine breaks governance, update patterns, data shape, and consumption.
The Book of Projects connects to the Spine **only via directional entity references** (`entity_ref`). The Spine does not know about the Book of Projects.

## 2. Sole Writer Architecture

The Book of Projects (`memory.org_memory`) is **append-only** and **highly governed**. It is never written to directly by user tools, standard sync pipelines, or general backend processes.

**The Triage Bot is the sole writer to the Book of Projects.**

### Write Pipeline
1. **Source:** Twin reasoning, human judgment (HITL via Ops Surface), or pattern recognition generates a "Knowledge Proposal" (e.g., a new Decision or Learning).
2. **Staging:** The Proposal lands in the Triage Bot's staging queue (`proposal_queue`).
3. **Scoring & Review:** The Triage Bot evaluates the proposal against organizational doctrine and routes it to a human-in-the-loop (HITL) if the confidence/impact requires it.
4. **Commit:** Only after approval does the Triage Bot write the append-only entry into `memory.org_memory` (and its R2 backing store for large narrative context).

## 3. Proposal Schema for Institutional Knowledge

When an agent or system proposes knowledge for the Book of Projects, it must use the `memory.propose` interface. Direct `upsert` or `write` commands to `org_memory` are banned.

```typescript
type KnowledgeCategory = 'decision' | 'commitment' | 'learning' | 'episode' | 'doctrine';

interface KnowledgeProposal {
  category: KnowledgeCategory;
  title: string;
  narrative_content: string; // The episodic context
  entity_refs: string[];     // e.g., ["account:Northwind", "deal:Renewal Q2"]
  source_evidence: any[];    // Links to the conversational memory, email, or signal that led to this
  confidence_score: number;
}
```

## 4. Triage Bot Governance Scoring

The Triage Bot automatically scores proposals to determine the governance rail:
- **Auto-Approve:** Very minor, high-confidence learnings derived from verified Spine facts.
- **HITL Review Required:** Decisions, Commitments, or Doctrine changes. The Bot places these in the Command Center queue for human approval.
- **Auto-Reject:** Proposals that conflict with locked Doctrine or lack sufficient evidence.

## 5. The Twin Context Assembly (Dual Read)

When the Twin requires context to answer a query or generate a recommendation, it must assemble context from both disconnected stores:
1. **Spine Read:** Gets the current state (e.g., Account health, Deal stage, Open tasks).
2. **Book of Projects Read:** Gets the institutional history for the referenced entities (e.g., Past decisions, Escalations, Learnings).

This ensures the Twin's reasoning benefits from both real-time operational data and permanent institutional memory.
