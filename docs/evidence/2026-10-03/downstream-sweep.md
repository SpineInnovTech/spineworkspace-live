# Downstream verification sweep

**Date:** 2026-10-03
**Status:** Proven locally
**Trace:** SPINE-OPS · SPINE-GOV
**Branch:** `cursor/spine-context-query-6413`

## Purpose

Verify the truth/context contract changes (all additive/optional) broke
no downstream suites, and triage any failures found.

## Results

| Suite | Result |
|---|---|
| projection-engine | 100/100 pass |
| gateway | 310 pass, 3 fail (pre-existing, see verdict) |
| govern | 25/25 pass |
| hermes | 21/21 pass |
| spine | 27/27 pass |
| intelligence | 107 pass, 1 fail → **fixed, 108/108** |
| workflow | 11/11 pass |
| connector | 21/21 pass |
| signals, continuity, twin-orchestrator, loader | no test suites exist |

## Intelligence fix (real change, this branch)

`chatgpt-brainstorm.vertical.integration.test.ts` failed at
`writeResult.success` — not from this branch's writer changes (proven:
identical failure with the pre-change writer restored). Root cause: the
test's sqlite schema predates the G-22 outbox-first write path and lacks
`pipeline_outbox_events`, so the intent insert threw. Fix is test-only:
added the table mirroring `promotion-outbox.ts` columns. Suite now
108/108.

## Gateway verdict (no change — owner decision)

Branch touches zero files under `services/gateway/` or
`packages/projection-engine/` (verified via merge-base diff); shared
changes are type-only and runtime-inert. The 3 failures are pre-existing
contract drift:

- 2× "fails closed when PROJECTION_* is missing" (got 403/200, want
  503): the implementation deliberately falls back to in-process
  entrypoint resolvers when loopback bindings are unbound
  (`projectionAuthorityPorts` — "identical env surface, same fetch
  contract"), because the deploy token cannot write the service
  registry. Verification still runs; this is **not** fail-open. Either
  the tests must be updated to the fallback contract (asserting
  tampered identities still fail without bindings) or the fallback
  must be reverted to hard-fail — a governance call.
- 1× profile boundary expecting `https://platform.spineworkspace.com/`
  hrefs: contradicts the frozen local Platform routes; same owner
  bucket as the discovery-registry drift.

## Proof

```text
projection-engine 100/100 · govern 25/25 · hermes 21/21 · spine 27/27
intelligence 108/108 (after 1-line schema fix) · workflow 11/11 · connector 21/21
gateway 310 pass / 3 pre-existing (zero branch files in gateway/engine)
git diff <base> HEAD -- services/gateway packages/projection-engine → empty
intelligence failure reproduced identically with pre-change writer
```

## Typecheck sweep (same day, follow-up)

`tsc --noEmit`: knowledge, intelligence, twin-orchestrator, continuity,
`@spineworkspace/types` clean. Pipeline matches its pre-existing
baseline exactly after removing one added error (test mock cast).
`mcp-connector` had 3 errors: 2 pre-existing discovery drift (same
owner bucket as the 3 test failures) plus 1 real defect from this
branch — `semanticSearch` typed its input as the schema *output*, while
the internal `continuity-bridge` caller passes raw args, which would
have silently defeated the approved-only default (`undefined` dropped
by `JSON.stringify`, knowledge falls back to false). Fixed by typing
`z.input` with `?? true` enforcement inside the function and an
explicit `approved_only: true` at the internal call site. Suite still
112/115 (same 3 pre-existing).

## Boundary

Local test proof only. Gateway boundary semantics await the
governance owner. C00–C14 are not PRODUCTION PROVEN.
