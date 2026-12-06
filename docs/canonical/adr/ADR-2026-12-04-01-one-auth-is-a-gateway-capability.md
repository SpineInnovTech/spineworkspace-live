# ADR-2026-12-04-01: One Auth is a Gateway capability; the Platform monorepo keeps six applications

**Status:** Accepted — founder direction, 2026-12-04. Decision 5 (six applications) is superseded by
[ADR-2026-12-06-01](ADR-2026-12-06-01-two-frontend-applications.md): two frontend applications, Marketing and Platform.
**Amends:** [ADR-2026-12-02-07](ADR-2026-12-02-07-workbench-repositories.md) ("`apps/workbench` stays until the first
repositories are live"), and phase W2 of [the Pure Platform completion plan](../../plans/2026-12-02-pure-platform-completion.md)
("onboarding and auth move to `apps/one-auth`").
**Unchanged:** [ADR-2026-12-02-04](ADR-2026-12-02-04-one-auth-clerk-canonical.md). Clerk remains the identity provider.
This ADR decides where One Auth runs, not who issues identities.

---

## Context

Three applications in this repository stand between the Platform and the Workbench repositories that
ADR-2026-12-02-07 calls for:

- **`apps/one-auth`** is a four-route Next.js app (`/`, `/sign-in`, `/callback`, `/sign-out`). It was meant to present
  Clerk sign-in. It has never been deployed: no `spineworkspace-one-auth` Worker exists. `auth.spineworkspace.com` is
  served today by `spineworkspace-gateway`, and `config/product-surfaces.json` already names `services/gateway` as the
  runtime owner of identity.
- **`apps/workbench`** is a host-routed renderer for the 13 domain manifests. It holds no session and no data, and
  serves no hostname. The `spineworkspace-workbench` Worker was last modified on 2026-10-23 and has no custom domain.
  ADR-2026-12-02-07 already makes it temporary.
- **`apps/web`** is the live Human Workbench on `app.spineworkspace.com` (`spineworkspace-web`). Its 113 API routes still
  hold Platform responsibilities: governed capability execution, sign-in and onboarding, and connector and webhook
  intake.

These facts were read on 2026-12-04 from Cloudflare Workers and Workers custom domains (read-only).

## Decision

1. **One Auth is a Gateway capability, not an application.** Sign-in initiation, the Clerk callback, session issuance,
   sign-out, organisation and workspace resolution, and the One Access hand-off run in `services/gateway` at
   `auth.spineworkspace.com`. Sign-in is presented by Clerk's hosted UI, reached through the Gateway, or by a minimal page
   the Gateway renders. No separately deployed frontend is needed.
2. **`apps/one-auth` is removed now.** It owns no live authority, so nothing has to migrate before deletion. Its
   behaviours become W2 acceptance criteria for the Gateway:
   - a post-sign-in destination is accepted only from a registry, never from an open redirect;
   - the credential becomes an actor only through the Gateway;
   - the credential is removed from the final URL;
   - sign-out ends the Clerk session as well as the local cookie. The deleted app only cleared its own cookie, so it
     never met this;
   - every One Auth response is sent with `Cache-Control: private, no-store`, `Referrer-Policy: no-referrer`,
     `X-Content-Type-Options: nosniff` and `X-Frame-Options: DENY`. #900 had added these headers to the deleted app.
3. **`apps/workbench` is removed now.** It never served traffic. Domain Workbenches are built in their own repositories,
   against `@spineworkspace/workbench-config` and `@spineworkspace/workbenches`, which stay in this repository.
4. **`apps/web` leaves in phases W0–W4,** because it still holds authority. W2 is retargeted from `apps/one-auth` to the
   Gateway. `apps/web` is deleted in W4, after its hosts are cut over to external Workbenches that pass authenticated
   acceptance:
   1. Gateway sign-in;
   2. tenant and workspace resolution;
   3. a projection read;
   4. a governed proposal, approval, execution and readback;
   5. a return to the originating Workbench.
5. **The Platform monorepo keeps six applications:** `apps/marketing`, `apps/platform`, `apps/admin`,
   `apps/agentic-home`, `apps/spine-fabric` and `apps/docs`. ADR-2026-11-12-03 still lists `apps/marketing` as a
   product application pending extraction, and that question stays open.

## Order

Three different orders are involved, and they are not interchangeable:

- **Build order** follows the package dependency graph: packages first, then services and applications in parallel.
  pnpm and turbo derive it, and the Bitbucket required gates run it. It is not chosen by hand.
- **Deployment order** follows runtime dependencies: data and infrastructure, then internal services, then the Gateway
  (including One Auth), then the Platform applications, then Marketing and Docs, then the external Workbenches. A
  consumer is never deployed ahead of what it calls.
- **Investment order** is the decision, set by what blocks the customer journey (Marketing → sign-in → Platform →
  Workbench):
  1. Gateway auth and the published consumer kit (ADR-2026-12-02-07 prerequisite 1);
  2. the Platform Console cutover, since production runs an external Lovable build rather than `apps/platform`;
  3. Marketing's hand-over of domain hosts to Workbenches;
  4. Admin, Spine Fabric and Agentic Home;
  5. Docs.

## Consequences

- `apps/one-auth` and `apps/workbench` lose their deployment registrations:
  - their `deployment-ownership.json` units;
  - their `deployable-catalog.json` entry;
  - the `one-auth` Workers Builds binding;
  - their entries in the Cloudflare build-bindings checker.
- `config/screens/applications.yaml` now targets the One Auth screens at `services/gateway`. They are still presented
  by `apps/web` until W2.
- The stale `spineworkspace-workbench` Worker is left in place. Deleting it is a Cloudflare change that needs separate
  approval.
- After W4, a design tool such as Figma Make needs one import per remaining application, six in all. Workbench design
  projects attach to the Workbench repositories.
