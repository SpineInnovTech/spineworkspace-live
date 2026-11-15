# Repository Archaeology Protocol

**Companion to:** [AGENT-OPERATING-CONTRACT.md](AGENT-OPERATING-CONTRACT.md)
**Purpose:** the mandatory, evidence-only procedure for establishing what the codebase
demonstrably does before any proposal, design or implementation.

## 1. Procedure

1. **Frame the question.** State the canonical requirement being checked (cite the operating
   model section, law, or ADR).
2. **Read the named files.** Every claim must be closed by reading the file it names — not by
   inference from names, READMEs, or prior register entries.
3. **Cite precisely.** `path/to/file.ts:LINE` plus a short verbatim quote for every claim.
4. **Classify with the strict labels:**

| Label           | Meaning                                                                     |
| --------------- | --------------------------------------------------------------------------- |
| **Implemented** | Confirmed by current, relevant code and/or live operational evidence.       |
| **Partial**     | Some elements confirmed; one or more required properties missing.           |
| **Absent**      | The area was sufficiently surveyed and contains no implementation evidence. |
| **Unknown**     | Insufficient access or evidence. _Not_ permission to declare a gap.         |
| **Conflicting** | Current implementation visibly violates an accepted canonical rule.         |
| **Deferred**    | Consciously not yet implemented, with an approved rationale.                |
| **Superseded**  | The canonical rule changed through a later approved decision.               |

5. **Mark the unknowns.** Anything not closed by reading is **Unknown**, with what would close it.
6. **No solutions.** The survey answers only: what does the code demonstrably implement; which
   canonical invariant does it satisfy, partially satisfy, violate, or have no evidence for; what
   evidence supports that; what is unknown.

## 2. Register format

Survey output extends
[`docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](../canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md)
with the standard stamp (commit SHA + date) and, per entry: canonical requirement · current
evidence (file:line + quote) · status · confidence · risk · dependency · recommended next action.

## 3. Rules

- Claims that could not be closed by reading code are **Unknown**, never inferred.
- Presence of code, a Wrangler manifest, or packaging is not proof of readiness — readiness is
  evidence-based: implemented → wired → deployed → verified end-to-end.
- Historical drift found in code is recorded as dated evidence; it is fixed by an approved change,
  not by editing the survey.
- The register is a measurement. When it disagrees with canon, that is a gap to close in code —
  never an amendment to canon.
