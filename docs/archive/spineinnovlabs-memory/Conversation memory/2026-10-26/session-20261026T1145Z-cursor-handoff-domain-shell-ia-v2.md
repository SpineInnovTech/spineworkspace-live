# Handoff — Domain Shell IA Full-Parity v2 (Locked)

**When:** 2026-10-26
**Agent:** Cursor
**Status:** Complete — founder blueprint locked as machine source of truth

## Goal

Lock the curated 13-domain Full-Parity v2 IA (blank-first, AS anatomy, Twin packs) into code + canonical doc so no domain remains thin.

## Decisions

- Blank-first is mandatory: every Work / Team / Org view has `status: "blank"`.
- Machine SoT: `packages/workbench-config/src/domain-shell-ia.ts` (`domain-shell-ia.v2-full-parity`).
- Canonical lock note: `docs/canonical/DOMAIN-SHELL-IA-FULL-PARITY-V2.md`.
- Runtime wiring (sidebar, routes, L1 shells) is **not** in this change — inventory only.

## Files

- `packages/workbench-config/src/domain-shell-ia.ts` — regenerated Full-Parity v2
- `packages/workbench-config/src/domain-shell-ia.test.ts` — 6 sufficiency / blank-first tests
- `packages/workbench-config/src/index.ts` — v2 exports
- `docs/canonical/DOMAIN-SHELL-IA-FULL-PARITY-V2.md` — lock summary + parity matrix

## Proof

- `pnpm --filter @spineworkspace/workbench-config exec vitest run src/domain-shell-ia.test.ts` — 6/6 pass
- Live count check: all 13 domains `domainShellIsSufficient === true` (AS 24/5/4, PE 25/5/4/8 agents, founderops 24/5/5/8 agents)

## Open / next

- Wire `DOMAIN_SHELL_WORK_MENUS` into sidebar / work host projection (explicit founder ask).
- Map blank views → Gateway view policy + empty L1 shells (no demo fixtures).
- Do not regenerate spreadsheet navigation until importer drift is reconciled.
