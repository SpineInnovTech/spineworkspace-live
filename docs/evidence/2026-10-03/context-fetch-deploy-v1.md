# context-fetch first deploy (v1)

**Date:** 2026-10-03
**Status:** Deployed, live bindings verified
**Trace:** SPINE-OPS · SPINE-CTX
**Branch:** `cursor/spine-context-query-6413`

## Deploy record

- Worker: `spineworkspace-context-fetch`
- Account: `a1bbbb12a32cdbb68dd170b09fe8b5f3`
- Version id: `fc0714fd-c6a1-4aae-8bdf-1b740431e835` (version 1)
- Bundle: 412245 B JS / 68998 B gzip (399931 chars served; multi-byte UTF-8
  accounts for bytes-vs-chars — local gunzip matches the served length exactly)
- Source commit of bundle artifact: `7ba90720`
  (`docs/evidence/2026-10-03/context-fetch-gzip.b64`)
- Method: MCP `cloudflare.request` — bundle staged as 8 hash-verified KV
  chunks (repo is private, raw fetch 404s), reassembled with full-bundle
  integrity check (len 92000, hash 3466599334), PUT as multipart module.
- All 8 staging chunks plus the earlier `p06-deploy-probe` key deleted after
  deploy (9/9 DELETE 200).

## Live bindings (GET script settings)

- `DB` d1
- `MEMORY` durable_object_namespace
- `SPINE` service
- `VECTORIZE` vectorize

No KV binding. `SPINE` targets `spineworkspace-spine` for tenant-scoped Neon
canonical reads.

## Migration note

First deploy required `new_sqlite_classes` for `ContextMemoryDO` (account is
on the free plan — API error 10097 with `new_classes`). The DO uses KV-style
storage only (`transaction`/`get`/`put`), which SQLite-backed namespaces
support. `services/context-fetch/wrangler.toml` (top-level and `env.prod`)
plus both deploy scripts now declare `new_sqlite_classes` under the same
`v1-context-memory-do` tag. A redeploy with the same tag must switch to
`migrated_classes` or a new tag once the class exists.

## Rollout / rollback

- Rollout: worker exists; no traffic routes to it until the gateway
  `CONTEXT_FETCH` binding is live against this worker name. Gateway redeploy
  is a separate operator step and is not done here.
- Rollback: DELETE the worker via
  `DELETE /accounts/{id}/workers/scripts/spineworkspace-context-fetch`,
  or PUT a prior bundle. No prior version exists (v1 is the first).
- Freeze: `runtime.context_fetch_revision` set to the version id above in
  `docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml`. Remaining freeze
  fields (workspace, user, host, CRM/support/communication, Work, goal,
  trace lineage) still require operator values from One Access — not
  invented here.

## Proof

```text
PUT /workers/scripts/spineworkspace-context-fetch → 200, put_success true
GET versions?per_page=1 → fc0714fd-c6a1-4aae-8bdf-1b740431e835 (number 1)
GET script settings → 4 bindings (d1, durable_object_namespace, service, vectorize)
node scripts/verify-p0-6-certification.mjs → 20 pass, 3 known-fail, 0 fail
```

## Addendum — live-invocation probe attempt (same day)

Tried to prove first execution via an ephemeral worker
(`p06-live-probe-ephemeral`) with a service binding to context-fetch.
Blocked on all invocation paths, all account-level:

- Cron trigger: account at the free-plan limit (5/5 cron triggers) —
  API 10072, no quota to attach one. Partial inventory: `integratewise-loader`
  (`*/5 * * * *`) and `knowledge-prod` (`0 * * * *`) hold 2 of the 5; 24
  other workers checked hold none. Repo lore (`services/*/wrangler.toml`
  comments) confirms several services deliberately avoid declaring crons
  because the legacy-owned quota is full. Reclaiming or migrating
  schedules is an operator/founder call — untouched here.
- workers.dev: edge 404/1042 on API-created workers — no public
  ingress to invoke through (same posture as context-fetch itself).
- Queue consumer: would touch shared queue config — rejected as too
  invasive for a probe.

The probe worker was deleted immediately (verified gone via 10007) and
its KV key confirmed absent (10009) — zero residue. First live
execution therefore still awaits the gateway `CONTEXT_FETCH` wiring
(operator runbook). No failure of the deployed worker is implied;
invocation is simply unreachable from outside until then.

## Boundary

Deploy proves worker existence and bindings only. C00–C14 are not
PRODUCTION PROVEN. No live Customer Zero trace exists. Gateway routing
and the remaining freeze fields are still open. (Prod D1 schema has
since been bootstrapped — see `context-fetch-live-deps.md`.)
