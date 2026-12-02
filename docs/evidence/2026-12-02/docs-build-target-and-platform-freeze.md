# Independent application deployment — docs registered, platform frozen

Date: 2026-12-02
Status: Proven locally (registry, ownership, plan); Blocked (platform release, live host binding, build execution)
Trace: SPINE-OPS → SPINE-DEV-PROFILE

Grounds the "7/7 build targets" objective against source and the live estate, and closes the one gap that was
actually open — Documentation — without overriding a frozen ADR for the Platform Console.

## What the registry said before this change

`config/deployments/cloudflare-workers-builds.json` held **68** bindings. Of the seven product applications,
six had a build binding (marketing, admin, agentic-home, spine-fabric, one-auth, and `web` as the migrating Human
Workbench). Two did not:

| Application | Before | Reason |
| --- | --- | --- |
| Platform Console (`apps/platform`) | no build binding | Unit is `releaseTarget: false` with a recorded freeze |
| Documentation (`apps/docs`) | no build binding, no wrangler config, no OpenNext config | Never wired for Workers |

The Platform Console freeze is `ADR-2026-11-26-02`: `platform.spineworkspace.com` is served by the Lovable console
(`NirmalPrinceJ/archive-to-app-bridge-85`) on the same Worker, and the unit note says the app *must not be released
until it is retired*. Registering a Workers Builds binding would build and upload a competing `spineworkspace-platform`
artifact on every push to `main`, so this change **deliberately does not register it**. The "7/7" target is therefore
6/7 in source, with the seventh blocked by a decision that is not mine to reverse.

An earlier iteration of this change did add the two platform bindings; the ownership checker did not object, but the
ADR does, so they were removed before commit.

## What changed

| File | Change |
| --- | --- |
| `apps/docs/wrangler.jsonc` | New. `spineworkspace-docs` (prod, route `docs.spineworkspace.com`) and `spineworkspace-docs-test` (no route), assets from `.open-next/assets`, no session or Gateway binding — Documentation is static reference. |
| `apps/docs/open-next.config.ts` | New. `defineCloudflareConfig({})` — no ISR persistence, no database bootstrap. |
| `apps/docs/package.json` | `build:cf:test` / `build:cf:prod`; devDeps `@opennextjs/cloudflare` and `wrangler`, which every OpenNext unit in this repo declares. |
| `apps/platform/package.json` | `build:cf:test` added so the frozen app still has a symmetric script (it already had `build:cf:prod`). No binding, no release. |
| `config/deployments/cloudflare-workers-builds.json` | Two docs bindings (test + prod) with pathIncludes scoped to `apps/docs/**`. **70** bindings total. |
| `config/deployments/deployment-ownership.json` | `docs` unit gains `config: apps/docs/wrangler.jsonc` and `releaseTarget: true`. |
| `scripts/release/circleci-release-plan.mjs` | `docs` added to `SERVICES`; without it the ownership checker reports `releaseTarget is set but … does not register it`. |
| `scripts/release/frontend-targets.test.mjs` | The assertion that `docs` has no wrangler config was the recorded gap; it now asserts no target is missing. |
| `pnpm-lock.yaml` | Regenerated. The committed lockfile was **already stale on a clean `HEAD`**: `pnpm install --lockfile-only` produced 197 insertions / 12 deletions before any of these changes. The full diff is 276/13, so ~80 lines belong to the docs devDeps. |

## Measured

| Check | Command | Result |
| --- | --- | --- |
| Build bindings | `cloudflare-workers-builds.json` parse | 68 → **70**, two new entries, both `service: docs` |
| Ownership | `node scripts/validate/check-deployment-ownership.mjs` | **exit 0** |
| Frontend targets | `node --test scripts/release/frontend-targets.test.mjs` | **5/5** — every target now present |
| Release plan | `node --test scripts/release/circleci-release-plan.test.mjs` | **79/79** |
| Lockfile completeness | `pnpm install --frozen-lockfile` | **exit 0**, 4.1 s — the frozen-install gate would pass |
| OpenNext resolution | `pnpm --filter @spineworkspace/docs exec opennextjs-cloudflare --version` | **1.20.14** after install (before install: `Command "opennextjs-cloudflare" not found`) |
| Evidence | `node scripts/validate/check-evidence.mjs` | clean |

`check-cloudflare-build-bindings.mjs` **exits 1** — it resolves `services/agentic-home/wrangler.toml`, and the same
crash reproduces on a clean `HEAD` with these changes stashed, so it is a pre-existing defect in that checker (it
assumes every bindings `service` is a directory under `services/`), not a regression from this change.

## Live estate, measured read-only

`GET /accounts/{id}/workers/domains` returns **401** with the approved Infisical token, so host → Worker attachment
**could not be read**. This is the same token that reads `/workers/scripts`, `/d1/database`, `/kv/namespaces` and
`/queues` successfully, so the gap is a missing scope on the token, not a missing API.

Unauthenticated `GET https://<host>/` (no browser headers, so bot protection interferes):

| Host | HTTP |
| --- | --- |
| spineworkspace.com | 200 |
| www.spineworkspace.com | 200 |
| admin.spineworkspace.com | 200 |
| app.spineworkspace.com | 200 |
| auth.spineworkspace.com | 200 |
| docs.spineworkspace.com | 200 |
| platform.spineworkspace.com | 406 |
| cs.spineworkspace.com | 406 |
| fabric.spineworkspace.com | 522 |
| ai.spineworkspace.com | connection error |

A 200 does not prove which Worker answered, and a 406 or 522 does not prove an app is down — this table identifies
nothing about ownership. The ownership record also notes docs as deployed on `cloudflare, mintlify`, so
`docs.spineworkspace.com` may currently be Mintlify-hosted; pointing it at a new Worker is a DNS/cutover decision,
not a registry change.

## Build proof

`pnpm --filter @spineworkspace/docs build` completed (Next build, 20 static routes plus dynamic
`/resources/blog/[slug]`), and `pnpm --filter @spineworkspace/docs build:cf:test` completed with
`Worker saved in .open-next/worker.js` — a 2,278-byte Worker plus bundled assets. Documentation is therefore
independently buildable for Workers, not merely registered.

## Not done

- **Nothing deployed.** No Worker created, no route attached, no DNS changed.
- ~~A real `next build` and OpenNext bundle for Documentation remain unverified.~~ Both now run and produce
  `.open-next/worker.js`; see Build proof above. What remains unverified is *deployment*.
- Platform Console remains at **0** build bindings by ADR. Overturning ADR-2026-11-26-02 is a founder decision.
- Application → One Auth, → One Access, → Entitlements and → shared session bindings are untouched by this change;
  the handoff contract they depend on was proven only as a contract and a store.
- Netlify's single `spineworkspace` project was not inspected; nothing here creates per-app Netlify projects.
