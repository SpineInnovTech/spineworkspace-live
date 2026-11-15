# Gateway deployment boundary

**Status:** Canonical runtime rule
**Trace:** SPINE-OPS

> Gateway is a long-lived trust boundary. Application builds consume it; they do not recreate it. Only a deliberate Gateway change may produce a new Gateway deployment.

A Spine Workspace build must never rebuild or redeploy the Gateway unless the Gateway itself, its runtime contract, or its deployment configuration changed.

```text
Frontend / Workbench build
        ↓
deploy frontend only
        ✕
        └── must NOT touch gateway

Service build
        ↓
deploy changed service only
        ✕
        └── must NOT touch gateway

Gateway change
        ↓
gateway-specific validation
        ↓
explicit gateway deployment
```

## What may produce a Gateway deployment

```text
services/gateway/**
services bundled into the Gateway worker (admin, billing, tenants)
packages imported by the Gateway
gateway wrangler config
gateway-specific migrations and contracts
gateway service-binding manifest
gateway binding declarations
explicit manual production promotion
```

## What must not produce a Gateway deployment

```text
apps/**
workbench UI
docs
marketing
unrelated services
general monorepo build
package lock changes alone
frontend deployment
Vercel deployment
```

## Production promotion

A Gateway file change does not publish production by itself.

```text
gateway change
→ build
→ tests
→ contract/boundary tests
→ produce immutable artifact/version
→ NO automatic prod deploy
→ explicit promotion
→ smoke test
→ traffic stays on previous version if proof fails
```

The deploy guard compares the current Gateway source/config hash with `docs/operations/gateway-deployment-record.json`. Equal hashes skip the deploy. The record stores, per environment:

```text
source SHA
gateway artifact/version ID
binding manifest hash
deployment timestamp
production route/domain
```

Workflows:

```text
.github/workflows/build.yml            builds and tests; never deploys the Gateway
.github/workflows/deploy-services.yml  changed non-gateway services only
.github/workflows/deploy-gateway.yml   Gateway only; manual production promotion
```

`scripts/release/deploy-platform.sh --service core` does not publish the Gateway. `--service gateway` runs the hash guard before Wrangler.

Gateway validation also runs the MCP Connector isolation check. The locked identities are the deployed workers `mcp-connector-test` and `spineworkspace-mcp-connector`. Test and prod must keep distinct workers, binding targets, and routes.
