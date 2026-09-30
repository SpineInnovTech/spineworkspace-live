# Lessons Learned — SpineWorkspace Spine Schema Session

**Date:** 2026-09-05
**Session:** Deep schema work, codebase excavation, architecture alignment

---

## What worked

### 1. Sub-agents for parallel work

Spawning multiple sub-agents to work on different domain schemas in parallel was highly effective. Five domains were built simultaneously, each with clear scope and no write conflicts.

### 2. Deep codebase excavation before building

Reading the actual SQL migrations (`055_adaptive_spine_12x11_full.sql`) revealed that the database was already account-centric. The TypeScript schema layer was the gap, not the database.

### 3. Real business context over generic fields

The user's Accounts Intelligence schema (14 tables, 233 fields) showed what "real business context" means. Generic fields like `good_looks_like` are not enough — fields need to be grounded in actual business operations (CSM narratives, maturity gaps, cycle time reductions).

### 4. Bridge keys as connective tissue

Defining 20 bridge keys (linked_initiative_id, linked_feature_id, etc.) that connect tables across domains is more valuable than adding more fields to individual tables.

### 5. Account as universal anchor

Everything must trace back to account_id. This is the single most important architectural decision.

---

## What didn't work

### 1. Building schema without reading the codebase first

The initial schema work created generic types that didn't match the actual database. The user had to redirect me to read the real SQL migrations.

### 2. Counting occurrences as verification

Grepping for field names and counting occurrences is not verification. It tells you the field exists, not that it's correct or useful.

### 3. Generic KPI fields

Initial KPI enrichment used fields like `good_looks_like` and `bad_looks_like`. These are too generic. Real business context means fields like `CSM_Narrative`, `Key_Business_Challenges`, `Digital_Maturity`.

### 4. Tool errors from parallel calls

Sending two tool calls in parallel frequently caused "tool input was not fully received" errors. One tool call at a time was more reliable.

---

## Key insights

### The schema is defined but not wired

The TypeScript types exist but the runtime doesn't use them. `neon-workbench.ts` returns raw untyped rows. The normalizer doesn't set bridge keys. The projection engine doesn't reference domain coverage.

### The real database is account-centric

`spine.account` is the root anchor. Every department table references `account_id`. The12 department schemas (sales, cs, support, eng, product, finance, legal, hr, etc.) all hang off the account.

### Connectors must connect once

The connector governance model (no duplicate connections, fetch from spine) is defined in schema but not enforced in the connector service.

### Progressive data maturation

Not all fields need to exist on Day 1. Bridge keys first. Rich fields grow with adoption. Three stages: Visibility → Diagnosis → Optimization.

---

## Priority next steps

1. Wire `spine-database-schema.ts` types to Neon queries in `neon-workbench.ts`
2. Implement connector duplicate-connection-blocking in `services/connector/`
3. Add `account_activity_event` table and populate `AccountActivityCounters`
4. Implement `CrossDomainTrace` following bridge keys
5. Surface KPI business context in the workbench

---

## Files created in this session

| File                                                      |   Lines   | Purpose                                                |
| --------------------------------------------------------- | :-------: | ------------------------------------------------------ |
| `packages/spine-schema/src/spine-database-schema.ts`      |   800+    | Maps 1:1 to actual Neon + D1 tables                    |
| `packages/spine-schema/src/account-anchor.ts`             |   400+    | Universal Account Anchor, BridgeKeys, ActivityCounters |
| `packages/spine-schema/src/account-intelligence.ts`       |    830    | 14 tables, 233 fields (Accounts Intelligence)          |
| `packages/spine-schema/src/domain-schemas/*.ts`           |   3,276   | All15 domains (77 interfaces, 1,373 fields)            |
| `packages/spine-schema/src/canonical-object-inventory.ts` |  2,800+   | 32 canonical objects with field definitions            |
| `packages/spine-schema/src/kpi-families.ts`               |   900+    | 13 KPI families with signal→work chains                |
| `packages/spine-schema/src/business-domain-coverage.ts`   |  1,100+   | 13 domain coverage registrations                       |
| `AGENTS.md`                                               |    213    | Agent operating guide                                  |
| `KNOWLEDGEBASE.md`                                        |    711    | Complete agent knowledgebase                           |
| `LESSONS.md`                                              | this file | Lessons learned                                        |

---

## Commits

| Hash       | Message                                                                                  |
| ---------- | ---------------------------------------------------------------------------------------- |
| `cbe82d8c` | feat(spine-schema): canonical object inventory, 13-domain coverage, KPI enrichment       |
| `7d8cc4fb` | feat(spine-schema): account-centric architecture, domain schemas, real DB schema mapping |
| `82c9e09e` | docs(agents): comprehensive agent operating guide                                        |
| `4fe1b7b7` | docs(agents): canonical three-layer identity                                             |
| `a0b9c3b0` | docs(knowledgebase): complete agent knowledgebase                                        |

---

## The doctrine

> Triage classifies. Governance decides. The Pipeline promotes. Spine owns organizational memory. Twin consumes the governed result.

> Build the bridges first. Pave the roads later.

> Account is the center. Everything that happens is counted against an Account. Then classified by Domain. Then categorized by Connector Category. Connector state is owned once, centrally, by the spine. Once connected, no other host/agent may reconnect the same connector; it must read through the spine.
