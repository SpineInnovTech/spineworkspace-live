# Agent Registry — production deployment, 2026-12-02

**Approval:** founder instruction "Prod" in-session, after the release path refused `agent-registry-test`
because the customer-zero fleet is not provisioned. Production publish was explicitly chosen over the
stub-first test bootstrap.

## Result

| Field | Value |
| --- | --- |
| Worker | `spineworkspace-agent-registry` (existing name — this is a deploy, not a new Worker) |
| Environment | prod (external) |
| Version | `e9713f04-48e8-4400-9dde-84478ba02a00` |
| Deployment created | 2026-12-02T12:36:19.180376Z |
| Traffic | 100% on that version |
| Bundle | 20.70 KiB / 4.64 KiB gzip |
| URL | `https://spineworkspace-agent-registry.nirmpapri.workers.dev` |
| Bindings | `DB` → `spineworkspace-spine-cache` (`782ba037-7c68-4ac8-ad0a-9e7f2ceab63a`), `PIPELINE` → `spineworkspace-pipeline`, `ENVIRONMENT=production` |

Deployed through the canonical script, not the API directly:

```bash
ALLOW_LOCAL_PROD_DEPLOY=true CLOUDFLARE_API_TOKEN=… \
  bash scripts/release/deploy-platform.sh --environment prod --service agent-registry --confirm-production
```

`ALLOW_LOCAL_PROD_DEPLOY=true` was required: the script blocks local production publishes by default and
names that flag as the explicit-approval escape hatch. The same run also performed the release-surface
validation and a Wrangler dry-run before uploading.

## Runtime observations (unauthenticated)

| Request | Response |
| --- | --- |
| `GET /` | 404 `{"error":"Not found"}` — correct: the Worker serves no root route |
| `GET /health` | 404 — the service defines no health route |
| `GET /api/agents` | **400** `{"error":"tenant_required","message":"x-tenant-id is required"}` |

The 400 is the meaningful one: the handler is live and fails closed on a missing tenant rather than
returning an empty list. Routes served: `GET/POST /api/agents`, `GET/PUT /api/agents/{id}`,
`POST /api/agents/{id}/heartbeat`, `POST /api/agents/initialize`.

## Not proven

- No authenticated read: no tenant-scoped call, no agent registration, no D1 write/readback.
- No Gateway binding from this service; the Console's Agent Manager still has no authorised contract.
- The customer-zero (test) fleet remains unprovisioned — `tenants-test` was deployed during this work, the
  rest is blocked on the `pipeline-test` ↔ `workflow-test` dependency cycle.
- No rollback exercise. Previous state: the Worker did not exist, so rollback is deletion, which was not done.

## Evidence commands

```bash
curl -s -o /dev/null -w '%{http_code}' https://spineworkspace-agent-registry.nirmpapri.workers.dev/api/agents
# 400 with tenant_required
curl -s "https://api.cloudflare.com/client/v4/accounts/3b815e3cd31a7ce892c2c65ea8873387/workers/scripts/spineworkspace-agent-registry/deployments" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN"
# deployments[0].versions[0].version_id = e9713f04… at 100%
```
