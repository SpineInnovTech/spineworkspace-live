# Independent frontend deployment: what is wired, and what is not

Evidence for `63296d243` and the infrastructure-first wiring pass. Source-derived unless a live probe is named.

## The traceable chain, per application

    app source -> build:cf -> own Worker -> custom domain -> identity -> Gateway -> capability -> service -> data

| Application | App dir | Worker (prod / test) | Host | Build binding | Release validation |
| --- | --- | --- | --- | --- | --- |
| Marketing | `apps/marketing` | `spineworkspace-marketing` / `-test` | spineworkspace.com, www | registered | PASS |
| Human Workbench | `apps/web` | `spineworkspace-web` / `-test` | app.spineworkspace.com | registered | PASS |
| AI Workbench | `apps/agentic-home` | `spineworkspace-agentic-home` / `-test` | ai.spineworkspace.com | registered | PASS |
| Platform Console | `apps/platform` | `spineworkspace-platform` / `-test` | platform.spineworkspace.com | not registered | frozen (ADR-2026-11-26-02) |
| Platform Admin | `apps/admin` | `spineworkspace-admin` / `-test` | admin.spineworkspace.com | registered | PASS |
| Spine Fabric | `apps/spine-fabric` | `spineworkspace-fabric` / `-test` | fabric.spineworkspace.com | registered | PASS |
| Documentation | `apps/docs` | none | docs.spineworkspace.com (DNS only) | not registered | no Worker config |
| One Auth | `apps/one-auth` (absent) | none | auth.spineworkspace.com | not registered | redirects to app login |

Registry: `scripts/release/frontend-targets.mjs` - `PRODUCT_TARGETS` is the seven; `apps/web` is a
`human-workbench` migration target that stays independently releasable.

## Measured facts

- Cloudflare Workers Builds registry: 66 bindings total, **10 frontend** bindings: 4 canonical applications x2 environments, plus legacy `apps/web` x2. Expected total during migration: 72; after web retirement: 70.
- Deployment ownership: **38 units** (28 platform, 10 frontend), **0 unmanaged apps**.
- `validate-platform-deployment.sh` PASS for marketing, web, admin, agentic-home, spine-fabric.
- `auth.spineworkspace.com` answers **302 -> app.spineworkspace.com/login**: the identity host is a redirect to the
  Human Workbench's login, not an independently deployed One Auth application. No `apps/one-auth` directory exists on
  the inspected branches.
- `apps/platform` is frozen by ADR-2026-11-26-02: platform.spineworkspace.com is served by the Lovable console from
  another repository, so a release from this monorepo would overwrite it.
- `apps/spine-fabric` had no Worker identity before this pass; it now has a config, an OpenNext target and build
  scripts, and passes surface validation.

## Wiring checklist, scored against evidence

| # | Item | Status |
| --- | --- | --- |
| 1 | Reconcile application, Worker and hostname ownership | partial - registry + 38 units; platform ADR unresolved |
| 2 | Reconcile main and dev application directories | not done - not measured this pass |
| 3 | Centralized One Auth and shared `packages/session` | not done - no `apps/one-auth`; session not imported by apps |
| 4 | One Access tenant and role gates | not done - no authenticated readback |
| 5 | Ingress queue-wiring audit and orphan repair | audit done (`ingress-flow.md`); 4 queues still consumerless |
| 6 | Missing application Wrangler and OpenNext configs | 2 of 3 closed (admin, agentic-home, fabric); docs remains |
| 7 | Register seven independent build targets | **4 of 7 canonical** (marketing, agentic-home, spine-fabric, admin) + legacy web; platform, docs, one-auth missing |
| 8 | Environment-specific bindings and secret references | config present; secret values unverified |
| 9 | Gateway and SDK connectivity from every application | not proven - no signed-in request observed |
| 10 | Build and deploy independent TEST versions | not done - no deployment this pass |
| 11 | Application switching and cross-application identity | not done |
| 12 | Promote reviewed production versions independently | not done - mechanism exists (`frontend-version.mjs`) |
| 13 | Prove external onboarding through governed execution | not done - depends on 3, 4, 5, 9 |

**Score: 2 complete, 2 partial, 9 open.** Nothing here should be read as deployment readiness.

## Identity authority (corrected)

Clerk is the canonical customer-facing identity authority per `ADR-2026-12-02-04`; Neon Auth remains a transitional
compatibility path and must not be disabled before Clerk is proven end to end. An earlier revision of this document
recorded Neon Auth as the authority - that was the implementation state, not the decision.
