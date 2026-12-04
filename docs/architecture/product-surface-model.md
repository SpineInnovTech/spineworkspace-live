# Product surface model — domain Workbenches are the final customer state

**Decision (founder, 2026-12-02):** the final customer state is **domain-based Workbenches** — the 13 domains
below, one Workbench each, over one shared Platform. Anything that is not a domain Workbench is either a
platform surface (Platform Console, Spine Fabric, Internal Admin), an identity surface (One Auth), or a
distribution/discovery surface (Marketplace, Marketing, Documentation).

This file records the model so the deployable catalog, the screen registry and the application estate describe
the same product. It does not replace the ADRs; it indexes them.

## The estate

| Surface | Kind | Customer-facing | One backend of its own | Notes |
| --- | --- | --- | --- | --- |
| 13 domain Human Workbenches (D01–D13) | Customer product | yes | no | `DOMAIN_APPS` in `packages/workbench-config` is the registry; D13 is Platform & Administration |
| AI Workbench / Agentic Home | Customer product | yes | no | Twin, prepared work, proposals |
| Platform Console | Customer product | yes | no | Integrations, connectors, capabilities, agents, configuration |
| Spine Fabric | Customer product | yes | no | Business Context, Adaptive Schema, data, knowledge, memory, continuity (ADR-2026-12-02-02) |
| Internal Admin | Internal operations | no | no | Physical infrastructure, deployments, privileged operations |
| One Auth | Identity authority | yes (as auth) | — | **Clerk-backed** (`ADR-2026-12-02-04`); Neon Auth is transitional compatibility pending an approved migration. Establishes sessions, never authorization |
| Marketplace | Distribution | yes | no | Catalog and install; a listing never grants executable trust |
| Marketing, Documentation | Public surfaces | yes | no | Positioning and guidance |

Every surface consumes the same Gateway, One Access, SDK and Adaptive Spine. None owns a database, a provider
credential system or a second authentication implementation.

## Naming and identity: what the estate actually shows

The proposed subdomains and the hostnames already in DNS are not two competing conventions — most of both serve
the Marketing Worker. Verified 2026-12-02: `account-success`, `businessops`, `humanresources`, `productengineering`
and `ops` all resolve to `spineworkspace-marketing`. The only domain host with a real Workbench behind it is
`cs.spineworkspace.com` → `spineworkspace-account-success`.

So the naming question is not "keep estate names or provision new ones"; it is "provision a host when there is an
application to serve it". `cs` is the live Account Success host and the correct target for acceptance. The proposed
per-domain names can be recorded as intended aliases without pointing them anywhere until their Workbench exists.

## What this rules out

- Treating `apps/platform-console`, `apps/one-access*`, `apps/portfolio` or `apps/activation` as parallel products.
  They are either the same surface under an older name or inputs to it; the catalog marks each one `gap` with the
  decision it needs rather than assigning an owner.
- Treating Spine Fabric as a Console section. It is an independent application (ADR-2026-12-02-02) with 28 modules
  across 9 areas, and the Console's context routes stay live only until Fabric has a verified host.
- Adding a second authentication implementation per frontend. Session verification is shared; applications differ
  only in policy (cookie scope, lifetime, recent-auth requirements), and authorization stays with Gateway + One
  Access.

## Where this is enforced today

- `packages/workbench-config` — the 13-domain registry, D-codes, slugs and marketplace pack mapping.
- `config/screens/*.yaml` + `scripts/screens/registry.mjs` — the Master Screen Registry and its report.
- `config/deployments/deployable-catalog.json` — every app and service with a class, lifecycle and owner note.
- `apps/spine-fabric/src/lib/modules.ts` — the 28 Fabric modules over 9 areas.
- `docs/operations/platform-management-coverage.md` — the Console's 121 views and their binding state.

## Open, and deliberately not decided here

- Which of `apps/platform-console`, `apps/one-access`, `apps/one-access-console` and `apps/portfolio` are inputs to
  the final surfaces versus dead weight. Each is classified `gap` in the catalog with its overlap named.
- The Worker name and hostname for Spine Fabric (`spineworkspace-fabric`, `fabric.spineworkspace.com` are proposed,
  not provisioned).
- The Folder Watcher unqualified deployment, which writes to the production pipeline queue (see
  `docs/evidence/2026-12-02/folder-watcher-deployment-identity.md`).
