---
name: gstack
description: "GStack: The 7-Stage Software Development Lifecycle & Role-Based AI Engineering Workflow (Think → Plan → Build → Review → Test → Ship → Reflect). Enforces rigorous engineering discipline, CEO/EM architecture locks, browser-first QA, and zero-trust security audits."
---

# GStack: Professional AI Engineering Operating System

GStack transforms AI assistants from generic autocompletes into a virtual high-caliber engineering team. It enforces a structured 7-stage software development lifecycle (SDLC) that eliminates "vibe-coding", architectural drift, and regressions.

```text
 ┌──────────────────────────────────────────────────────────────────────────────┐
 │                              GSTACK 7-STAGE SDLC                             │
 └──────┬──────────────┬──────────────┬─────────────┬─────────────┬─────────────┘
        │              │              │             │             │
        ▼              ▼              ▼             ▼             ▼
   [ 1. THINK ]  [ 2. PLAN ]    [ 3. BUILD ]  [ 4. REVIEW ] [ 5. TEST ] ──▶ [ 6. SHIP ] ──▶ [ 7. REFLECT ]
    /office-hours /ceo-review    /build        /review       /qa              /ship          /reflect
                  /eng-review                  /sec-audit    /browser-test
```

---

## The 7 Core Lifecycle Stages

### 1. Think (`/office-hours`)

- **Role**: Founder / YC Partner
- **Objective**: Interrogate product assumptions before any code is planned or written.
- **Process**:
  - What is the core problem? Who is the ideal customer persona (ICP)?
  - What is the minimum viable wedge?
  - Does this feature add real customer value or is it bloated complexity?
  - Output a 1-page Product Intent Brief.

### 2. Plan (`/plan-ceo-review` & `/plan-eng-review`)

- **Role**: CEO & Principal Engineering Manager
- **Objective**: Lock system architecture, contracts, and schema boundaries to prevent hallucinations.
- **Process**:
  - **CEO Review**: Validate strategic alignment, user UX affordances (Tables, Views, Docs, Four Buttons).
  - **Eng Review**: Define exact TypeScript interfaces, API schemas, migration scripts, and test matrices.
  - Output an immutable Implementation Plan with explicit boundary constraints.

### 3. Build (`/build`)

- **Role**: Senior Full-Stack Engineer
- **Objective**: Implement clean, idiomatic, typed code in disciplined steps.
- **Process**:
  - Follow the approved implementation plan line-by-line.
  - Maintain type safety (`strict: true`, zero `any`).
  - Keep components modular and single-responsibility.
  - Implement zero-trust boundaries: AI proposes, human approves.

### 4. Review (`/review` & `/security-audit`)

- **Role**: Staff Code Reviewer & Chief Security Officer
- **Objective**: Conduct multi-dimensional code quality and zero-trust security audits.
- **Process**:
  - **Code Quality**: Check for dead code, duplicate abstractions, and performance bottlenecks.
  - **Security Audit**: Verify tenant isolation (`tenant_id`), authentication token propagation, PII sanitization, and SAIF compliance.

### 5. Test (`/qa` & `/browser-test`)

- **Role**: QA Lead & Visual Experience Designer
- **Objective**: Browser-first verification and automated test suite validation.
- **Process**:
  - Run full unit and integration test suites (`pnpm test`).
  - Perform real browser-rendered checks: verify responsive layouts, interactive affordances, and accessible names.
  - Catch and eliminate UI regressions, visual clipping, or broken states.

### 6. Ship (`/ship`)

- **Role**: Release Engineering Manager
- **Objective**: Production build verification, packaging, and zero-defect deployment gate.
- **Process**:
  - Run complete production build across all monorepo packages (`pnpm build`).
  - Validate bundle budgets, static page generations, and worker bindings.
  - Update release changelog and immutable commit references.

### 7. Reflect (`/reflect`)

- **Role**: Engineering Post-Mortem & Memory Architect
- **Objective**: Synthesize lessons learned and promote learnings to the operational knowledge base.
- **Process**:
  - Document what went well, root causes of any build/test issues encountered, and architectural improvements.
  - Ingest proven patterns into workspace rules (`AGENTS.md` / `CLAUDE.md`).

---

## GStack Execution Rules for SpineWorkspace

1. **Architecture First**: Never write code without passing through Plan (CEO/Eng review).
2. **Spine Fortress Invariant**: The Fortress Spine is single source of truth; external tools mutate ONLY through minted human approval tokens.
3. **Four-Buttons Affordance**: Always wire contextually (`Store in Spine`, `Ask your Twin`, `Assign your Twin`, `Approve Twin's Action`).
4. **All Tests Green**: Never declare a task complete unless `pnpm test` and `pnpm build` pass 100% cleanly.
