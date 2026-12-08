# UX Pilot programme decisions — 2026-12-08

Owner decisions that unblock the remaining screen implementations. These override the earlier
mapping conflicts recorded in `docs/operations/ui-reconciliation-report.json`.

## 1. Context IA

- Screen 17 · Context Bundles & Projections → `/context/bundles` (new route).
- Screen 18 · Files, Documents & Media → `/context/files` (new route).
- Screens 17 and 18 are not collapsed into `/context`.
- Screen 14 · Living Context & Memory keeps `/context` and `/memory`.
- Screen 16 · Book of Records & Spine Fabric → `/context/fabric` (new route) and `/context/graph`.
  `PLT-SFS-001` (Fabric Store) is assigned to Screen 16, not Screen 14.
- Screen 19 · Continuity & Checkpoints keeps `/context/continuity`.
  Relationship/Lineage belongs in Screen 16's record and graph detail.

## 2. Developers and Agentic

- Screen 32 · API Playground → `/developers/playground`; `/developers` stays the section entry.
- Screen 24 · Playground & Evaluations → `/agentic/playground` (new route); `PLT-AIH-002` moves there.
- Screen 25 · Prompts & Tools → `/agentic/prompts` (new route); it owns the prompt editor and slash
  commands and links to Screen 13 for capability bindings.

## 3. Organization and Govern

- Screen 46 · Application Registry → `/organization/application-registry` (new route) under
  Organization Admin; it owns client registration and the entitlement-scoped switcher preview.
- Screen 56 · Compliance & Evidence Centre → `/govern/evidence` (new route).
- `/govern/observability` stays for health and telemetry.

## Consequence

Screen 14 has no approved frame after the reassignment. It must not inherit the Fabric Store frame;
a Living Context & Memory frame is required from UX Pilot before it can be marked applied. Until
then it is recorded as a design gap, not misapplied.

Implementation order: routes and navigation, then frame markers and titles per screen, then
reconciliation/gate updates.
