# SpineWorkspace — YC W27 Package

**Prepared:** 2026-10-21 · **Repo baseline:** `dev` @ `b92b27b26` (22 uncommitted files in the working tree at audit time)
**Batch:** Y Combinator Winter 2027 — on-time deadline **2 Nov 2026, 8pm PT**; decisions by 11 Dec 2026; batch Jan–Mar 2027, in person in San Francisco.

## Contents

| # | Document | Audience | Use |
|---|---|---|---|
| 01 | [Fundamental issues audit](01-FUNDAMENTAL-ISSUES-AUDIT.md) | Founder, engineering | Code-level findings with file:line evidence, severity and minimum repair |
| 02 | [Architecture](02-ARCHITECTURE.md) | Engineers, technical investors | System context, containers, flows, memory, host connectivity — target vs. as built |
| 03 | [Technical specification](03-TECHNICAL-SPECIFICATION.md) | Engineers | Stack, identity, MCP surface, contracts, data model, execution, security |
| 04 | [Implementation status & plan](04-IMPLEMENTATION-STATUS-AND-PLAN.md) | Founder | Evidence-graded status, 12-day plan to submission, 90-day plan |
| 05 | [YC W27 application draft](05-YC-W27-APPLICATION-DRAFT.md) | Founder | Every form question drafted from evidence; `[FILL]` / `[VERIFY]` where only you know |
| 06 | [One-page technical summary](06-ONE-PAGE-TECHNICAL-SUMMARY.md) | YC partner or investor, if asked | The architecture on one page |

## Decisions so far

- **First workflow (21 Oct; confirmed after reviewing all of `apps/`):** Account Success at technical B2B companies, with the TAM view built into the same account page. Reasons: 05, "The wedge".
- **Apply to W27.** Don't wait for a later batch: YC's FAQ calls waiting "a mistake", and re-applying is common.
- **Product estate.** Implementations exist outside this repo:
  - the Lovable workbench `NirmalPrinceJ/Business_Intelligence` — the full UX, on mock data;
  - a Lovable TAM app wired to its own Supabase;
  - the *Accounts Intelligence* domain model (14 tables, 233 fields).

  Inventory and the consolidation decision: 04 §2.

## How to read it

- YC does not review architecture documents. It reads a short application form, watches a one-minute founder video, and may open a demo. Documents 05 and 06 are YC-facing; 01–04 are internal.
- There is no "YC standard" for technical documentation. 02 and 03 use common engineering formats: C4-style views and an arc42-style specification. 05 follows the questions on YC's form and Paul Graham's *How to Apply to Y Combinator*: be clear, matter-of-fact and specific.
- Truth levels used throughout:
  1. **Canon** — documented intent.
  2. **Code present** — exists at the baseline SHA.
  3. **Static** — tests or type checks pass.
  4. **Runtime-verified** — observed in a named environment.
  5. **Production.**

  Claims repeated from earlier evidence documents, not re-observed here, are marked *per &lt;document&gt;*.
- This package does not change canon. Where code and canon disagree, 01 records it as a finding.

## Provenance

Written by an AI agent (Kiro). Sources:

- **Canon:** doc 38, the locked canon v2 headers, `AGENTS.md` (identity section), the triage and org-memory canon, and the marketing claim gate.
- **Programme evidence:** the runtime-canon-conformance and runtime-verification-certification specs and their evidence, plus `docs/evidence/2026-10-18` and `2026-10-21`.
- **Direct checks:** the shared desk `STATUS.md`, code inspection at the baseline, and unauthenticated DNS/HTTP probes run on 2026-10-21.
- **YC:** the apply page, the FAQ and the how-to-apply essay.

The mandatory `AGENTS.md` agent declaration is intentionally omitted because the full constitutional set (`00`, `07` and the context-first plan) was not read in this session.

## Files in this folder that are not part of this package

Another session wrote four files here on 21 Oct, between 21:35 and 21:36:

- `APPLICATION.md`
- `FUNDAMENTAL_ISSUES_AUDIT.md`
- `ONE_PAGE_TECHNICAL_SUMMARY.md`
- `WEDGE_ACCOUNT_RENEWAL.md`

They were left untouched. `FUNDAMENTAL_ISSUES_AUDIT.md` declares all findings "closed & verified" and names the repo `SpineInnovLabs/spineworkspace-live`. Code at `b92b27b26` does not support the "closed" claim (see 01: FI-02, FI-03, FI-04).

Keep one set before anything leaves the repo.
