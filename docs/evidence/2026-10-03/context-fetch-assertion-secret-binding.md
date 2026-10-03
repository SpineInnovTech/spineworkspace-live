# CONTEXT_FETCH_ASSERTION_SECRET — live binding (gateway v7 + context-fetch v3)

**Date:** 2026-10-03
**Status:** Live — assertion secret provisioned and bound on both workers
**Trace:** SPINE-OPS · SPINE-CTX · SPINE-AUTH
**Branch:** `cursor/p0-6-context-fetch-v2-6413`

## Verdict

Prod gateway and context-fetch now share `CONTEXT_FETCH_ASSERTION_SECRET`
via Cloudflare Secrets Store. Gateway can sign context-fetch requests;
context-fetch verifies gateway assertions. Removes the prior
`503 CONTEXT_FETCH_AUTH_UNAVAILABLE` blocker when only the service binding
was present.

## Live state

| Field | Gateway | Context-fetch |
| --- | --- | --- |
| Worker | `spineworkspace-gateway` | `spineworkspace-context-fetch` |
| Version | **7** (`682c90c6-5fc2-477a-9838-0b3a62c1cf4b`) | **3** (`2df2c0f4-bc49-4bf1-bb56-4541997b5ffe`) |
| Bindings | **49** (was 48) | **5** (was 4) |
| `CONTEXT_FETCH` | → context-fetch | — |
| `CONTEXT_FETCH_ASSERTION_SECRET` | secrets store ref | secrets store ref |

| Secrets Store | Value |
| --- | --- |
| Store id | `1fd83fc5881e4cd296ae3c2fbe80693c` |
| Secret name | `CONTEXT_FETCH_ASSERTION_SECRET` |
| Secret id | `9175a79269b3455989a58f7ebf4c0634` |
| Status | **active** |
| Scopes | `workers` |

## Procedure used

1. POST secrets store create (array body per CF API) — secret `active`
2. GET gateway settings — append `secrets_store_secret` binding
3. PATCH gateway settings (multipart) → v7
4. GET context-fetch settings — append same binding
5. PATCH context-fetch settings → v3
6. Verify bindings + secret status via MCP audit

## Rollback

Remove `CONTEXT_FETCH_ASSERTION_SECRET` binding from both workers via
settings PATCH (restore prior binding lists). Secret may remain in store
for audit; rotate if compromised.

## Proof

```text
POST secrets_store .../secrets → 200, secret id 9175a792..., status active
PATCH gateway settings → 49 bindings, assertion secret present → v7
PATCH context-fetch settings → 5 bindings, assertion secret present → v3
node --test scripts/p0-6-live-wiring-audit.test.mjs — pass
```

## Boundary

Binding + secret provision prove auth path is **available**. C01/C03
PRODUCTION PROVEN still require operator JWT, populated pre-flight freeze
(CRM/support/communication from One Access), and recorded live traces.
No synthetic context for certification.
