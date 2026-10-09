# Agent Operating Contract

**Status:** ACCEPTED — binding on every AI agent, coding assistant and tool host working in this
repository (MiMo, Claude, GPT, local agents, CI agents).
**Authority:** downstream of `docs/canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`,
`docs/canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md` (mandatory architecture map),
`docs/canonical/01-SPINEWORKSPACE-OPERATING-MODEL.md`, and the ADRs under `docs/canonical/adr/`.

## 1. Why this exists

The architecture already exists. Agents that propose designs before reading the canon invent an
architecture — the exact failure this contract exists to prevent. The operating model, vocabulary,
laws and decision records are in-repo precisely so that agents retrieve them **before** generating
any change.

## 2. Mandatory reading order

Before proposing or implementing anything that touches product behavior, schemas, projections,
connectors, memory, governance or execution:

1. `docs/canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` — constitutional canon.
2. `docs/canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md` — mandatory full ASCII map
   (YAML boot-first, flows A–D, truth–context linking, human entry, execution loop; subordinate to `00`).
3. `docs/canonical/01-SPINEWORKSPACE-OPERATING-MODEL.md` — the integrated operating model.
4. `docs/canon/README.md` — operating pack index (`STEP-BY-STEP-OPERATING-MAP`, placement, four-flow map).
5. `docs/canonical/18-CANONICAL-GLOSSARY.md` — vocabulary. Use these terms with exactly these
   meanings; never reintroduce retired terms.
6. Relevant ADRs under `docs/canonical/adr/` — accepted decisions with their rationale
   (including `ADR-2026-10-06-03` for mandatory `07` read order).
7. `docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md` — what the code currently
   does and does not do (evidence-only).
8. `docs/canonical/README.md` — document classes and source precedence.

## 3. Behavioral rules

1. **Survey before proposal.** Run the
   [Repository Archaeology Protocol](REPOSITORY-ARCHAEOLOGY-PROTOCOL.md) against the affected
   area before designing anything. No solution may precede evidence.
2. **Canon over invention.** If the operating model or an ADR answers the question, follow it. If
   a proposed change requires altering canon, stop: identify the contract, write an ADR, and
   await approval. Never silently rewrite canonical documents.
3. **Vocabulary discipline.** Use the glossary terms. Retired terms (Cognitive Twin, IQ Hub, Twin
   Workbench as a label, DigitalTwin as product language) are prohibited in new text.
4. **Boundaries are not suggestions.** AI never directly reads or writes canonical Spine; the Twin
   never self-approves; providers' success is never completion; personal and AI memory never
   silently become organizational memory; MCP/ACP never grant authority; confidence never grants
   authority.
5. **Evidence-only surveys.** Gap/register claims cite file:line (or config/commit/test) that was
   actually read. Use the status labels with strict meanings: **Implemented / Partial / Absent /
   Unknown / Conflicting / Deferred / Superseded**. "Unknown" means insufficient evidence — it is
   never permission to declare a gap. Surveys contain no solutions, no refactors, no redesigns.
6. **One reversible slice at a time.** Implementation proceeds as staged vertical slices with
   verification, not big-bang rewrites.
7. **Report honestly.** If a test fails, say so with the output. If a step was skipped, say so.
   Never claim clean-scan or production readiness without evidence.
8. **E2E-first founder priority.** Apply the binding operational directive
   [`E2E-FIRST-DELIVERY-DOCTRINE.md`](../canon/E2E-FIRST-DELIVERY-DOCTRINE.md): one
   complete, founder-accepted end-to-end user journey before routine secret rotation,
   API-key churn or unrelated vault/infrastructure hygiene. Maintain current security and
   authorization controls. A verified compromised credential, credential directly blocking
   E2E, or immediately material security requirement warrants only the smallest safe fix;
   resume the same E2E path afterward.

## 4. Change protocol for canon

New source material (founder documents, chats, PDFs, external specs) is ingested as **controlled
evidence**: extract claims → compare with the canonical model → classify as _confirms / extends /
conflicts / historical / unresolved_ → submit a canonical amendment or a new ADR if needed →
preserve provenance. Newly read material must never silently mutate the canonical record.
