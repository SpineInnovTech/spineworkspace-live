# Governance Delegation Manifest — intelligence → govern (G5)

_Measured 2026-08-25 (cycle 4). Read-only audit + static gate; no prod mutation._
_Evidence hierarchy: file-level anchors below; runtime probes via gateway are auth-gated (401 CF-Access pre-routing) — noted where applicable._

## 1. The gap, re-classified

Cycle-1 recorded G5 as "intelligence→govern unbound (`env.GOVERN?.fetch`)". Cycle-4 audit **corrects** that classification:

> **MUTED-to-HEALTHY for the merged path, DISCONNECTED at the canonical level.**
> No `GOVERN` service binding exists (cycle-1 was binding-true), but governance was **deliberately re-homed inside the intelligence worker in v3.6** — `services/intelligence/wrangler.toml:171` comment + commits `b8ff3b27b`, `f05bbbd42` — and every call site degrades gracefully. Nothing 500s unbound. The real defect is **architectural**: the internal engine is non-canonical and fully decoupled from the still-deployed, still-bound canonical worker `spineworkspace-govern-worker`.

## 2. What actually resolves today (merged path)

| Surface                     | Location                                                                                                                                                                                                                                                                                                                   | Behaviour                          |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Internal govern app mounted | `src/index.ts:353-365` — `/policies/*`, `/approve/*`, `/audit/*`, `/govern/*`, `/v1/proposals/*`                                                                                                                                                                                                                           | VERIFIED (file)                    |
| Self-reference injection    | `src/index.ts:102-104` — `(runtimeEnv as any).GOVERN = { fetch: governApp.fetch }`                                                                                                                                                                                                                                         | in-memory, unconditional           |
| Approve/reject endpoints    | `src/govern/index.ts:699,727` — `POST /v1/proposals/:id/approve` / `reject` (+ legacy aliases `/v1/approve` L450, `/v1/reject` L489)                                                                                                                                                                                       | 4 aliases of one decision function |
| Call-site guards            | `act/index.ts:209-249` (fail-safe 503, test-asserted), `think/cognitive-brain.ts:1461` (ternary → 403 `govern_check_failed`), `think/continuity.ts:79,96` (warn+skip), `agents/general.ts:241` (error object; `GOVERN!` at :295 transitively safe), `index.ts:630` (`?.`, MUTED dead branch — superseded by L588-627 path) | 0 unguarded paths (gate I3)        |
| Positive test evidence      | `action-loop.test.ts` **13/13 passed** (re-run 11:25)                                                                                                                                                                                                                                                                      | VERIFIED                           |

## 3. The canonical disconnect (the actual G5B defect)

| #   | Canonical contract (wrapper v2.2 / unified-model-canonical-v2.md)                                                  | Reality                                                                                                                                                                  | Status             |
| --- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ |
| 1   | Governance = hard gate: intent → capability → **governance → approval token → Hermes → provider → reconciliation** | Intelligence executes its own approvals inside the worker (direct D1 writes, `proposal.ts:946-1040`)                                                                     | DISCONNECTED       |
| 2   | Approval requires matching authority record + immutable plan                                                       | `approval_id = proposal_id` — `proposal.ts:735` comment "approval same as proposal for now"; no authority store                                                          | BROKEN             |
| 3   | Browser/Twin governed command → Capability Fabric (writePath)                                                      | `POST /v1/twin/act` (`cognitive-brain.ts:1387`) → self-referential internal govern; **0** `@spineworkspace/capability` imports in `services/intelligence/src`             | DISCONNECTED       |
| 4   | Twin-handoff surface                                                                                               | `src/handoff/*` written but never mounted — `index.ts:25` exports only `HandoffTimeoutDO`; no `/v1/twin/handoff` route                                                   | BROKEN (dead code) |
| 5   | Hermes executes only canonical GOVERN authorizations                                                               | Hermes bound to `spineworkspace-govern-worker` (`services/hermes/wrangler.toml:20,101`); any intelligence-issued approval would never validate in Hermes' authority store | DISCONNECTED       |

Boundary evidence: `services/govern/wrangler.toml:10` `name = "spineworkspace-govern-worker"`; Cloudflare connector (read-only): workers `spineworkspace-govern` + `govern-test` **live**, plus `intelligence`/`-test`/`-prod`/`spineworkspace-intelligence`. Intelligence binds **no** GOVERN in dev/test/prod (only CONNECTOR/WORKFLOW/KNOWLEDGE/PIPELINE).

## 4. Gate invariants (verify:intelligence-govern, honest RED)

| Invariant                                       | Result                                                                                                                                                                      | Basis                                                     |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| I1 Declared surface: binding XOR internal mount | **PASS** (internal mount, index.ts:102)                                                                                                                                     | wrangler.toml GOVERN bindings = 0; env blocks: test, prod |
| I2 No unguarded `GOVERN!.fetch`                 | **PASS** (1 allowlisted: general.ts:295, guarded by L241)                                                                                                                   | scan of all src/\*_/_.ts (tests excluded)                 |
| I3 All call sites guarded                       | **PASS** (0 unguarded)                                                                                                                                                      | guard-line + inline-ternary association                   |
| I4 Single approval engine per route family      | **FAIL** — 4 aliased endpoints in one internal engine (API redundancy); canonical endpoints (`/v1/approvals`, `/v1/authority/approvals/consume`) not exposed by this worker | route registry scan                                       |
| I5 Canonical conformance                        | **FAIL** — 0 capability-fabric imports; self-referential `approval_id`                                                                                                      | grep + `proposal.ts:735`                                  |
| I6 Twin-handoff mounted                         | **FAIL** — handoff routes never mounted (dead code)                                                                                                                         | `index.ts` import + literal route scan                    |

**Exit code 1 by design** — the gate converts the measured canonical disconnect into a permanent, re-runnable measurement (same pattern as G3 `verify:gateway-bindings`, G4 `verify:spine-schema`). It must NOT enter merge-blocking CI until D14 is decided.

## 5. Owner decision — D14: which governance is canonical?

- **D14a — Legitimize the internal engine**: mint canonical authority records (authority store + non-self-referential approval ids), add Capability Fabric checks, and make Hermes consume intelligence approvals. Largest change; aligns with the v3.6 merge direction. Contact surface: `proposal.ts:685-745`, `execution_packages` insert.
- **D14b — Restore the canonical binding**: point `env.GOVERN` at `spineworkspace-govern-worker` in all three env blocks (dev/test/prod), route intelligence's check/propose through it, delete/alias the internal engine. Smallest config change but contradicts the v3.6 merge commit — needs a decision on the merge claim itself.
- **D14c — Accept and document**: keep the internal engine as the product's governance; update the canonical contract (wrapper writePath) to match reality; delete `src/handoff/*` or mark deprecated; drop "canonical worker" claims from docs.

## 6. Unknowns (U)

- **U1** Whether `/v1/proposals/:id/approve` and the action-loop decision handling can ever process the same proposal (two D1 stores: `action_proposals` vs `governance_data`) — no cross-reference found.
- **U2** `hono` not linked in root `node_modules` (pnpm virtual store only) — `act.test.ts`/`intelligence.test.ts` fail to _load_ (env issue, not code); `govern/policies.test.ts`, `proposal.test.ts` untested.
- **U3** Live `/v1/twin/act` behaviour (403 vs internal approval) — requires network; not probed this cycle.
- **U4** Which worker `intelligence.dev.spineworkspace.com` routes to at Cloudflare (4 candidate names).

## 7. Re-prove

```bash
node scripts/smoke/verify-intelligence-govern.mjs          # EXIT=1 (honest RED, matrix above)
NODE_OPTIONS=--experimental-sqlite npx vitest run services/intelligence/src/action-loop.test.ts  # 13/13
```
