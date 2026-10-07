# Monorepo deployment hygiene (clean state)

**Trace:** SPINE-OPS  
**Canonical release plane:** **CircleCI** manual pipelines + **Smart Deployments markers** — not Vercel/Netlify git hooks, not push-triggered publishes.

**Principle:** A git push runs the **test gate only**. Each production-affecting surface ships in its **own** release run, recorded as a **deployment marker** (`plan` → `RUNNING` → validation / outcome) in CircleCI Deploys.

---

## Clean state (target)

| Layer | What “clean” means |
|-------|-------------------|
| **Git hosts** | No Vercel/Netlify repo bindings — [DECOMMISSION_VERCEL_NETLIFY.md](./DECOMMISSION_VERCEL_NETLIFY.md) |
| **GitHub Actions** | Validate-only on push/PR — `scripts/check-deployment-policy.mjs` |
| **CircleCI `ci`** | Build + policy gates only when `deploy_component` is empty |
| **CircleCI release** | Parameterized `deploy_component` × `deploy_environment` × optional `deploy_service` / `deploy_pages_target` |
| **Deploy truth** | **One marker per real publish** — `circleci run release plan|update` for plan `spineworkspace-release` |

Marker identity (must stay stable for Deploys UI + Datadog):

| Field | Value |
|-------|--------|
| `plan_name` | `spineworkspace-release` |
| `namespace` | `spineworkspace` |
| `component_name` | `services` \| `gateway` \| `pages` |
| `environment_name` | `dev` \| `test` \| `prod` |
| `target_version` | `${CIRCLE_SHA1}` (or `${TARGET_VERSION}` from Deploys UI) |

Environments and components: [circleci-deploy-environments.md](./circleci-deploy-environments.md). Evidence: `docs/evidence/2026-10-04/circleci-smart-deployments.md`.

---

## Two lanes (do not mix)

### 1. Test gate (automatic)

Triggered on push/PR with **no** deploy parameters:

- Workflow `ci` → job `gate` (deployment policy, external-hosting policy, fabric, build, …).
- GitHub Actions `CI — Build & Validate` — same policy scripts; no publish steps.

### 2. Release (manual — **deployment markers**)

Triggered only via **Trigger Pipeline** (parameters) or CircleCI **Deploys** UI (`deploy.yml` / `rollback.yml`).

**Pick exactly one component per run** (monorepo hygiene: never “deploy everything” from one button):

| You changed… | `deploy_component` | Also set |
|--------------|-------------------|----------|
| Core Workers (`pipeline`, `connector`, …) | `services` | `deploy_service` = `core` or one service name |
| `services/gateway` | `gateway` | Never use `services` for gateway |
| `apps/web` / workbench static | `pages` | `deploy_pages_target=web` |
| `apps/marketing` | `pages` | `deploy_pages_target=marketing` |

**Defaults:** `dry_run=true` until you intend to publish. **Prod:** branch `main`, `deploy_environment=prod`, `confirm_production=true`, non-empty `test_release_evidence`.

**Marker lifecycle** (in `.circleci/config.yml` `deploy-release`):

1. **Plan** — `circleci run release plan spineworkspace-release` when `cc_will_publish` is true (`scripts/circleci/deploy-marker-env.sh`).
2. **Publish** — `scripts/circleci/publish-surface.sh` (single surface only).
3. **RUNNING** — `circleci run release update … --status=RUNNING`.
4. **Validation** — job `release-smart-validation` (`type: release`) on live (`dry_run=false`) workflows; Datadog webhook `spineworkspace-deploy`, auto-rollback on failure.
5. **FAILED** — `on_fail` update when a plan was created.

Dry-run and hash-guard **skip** plan/publish — no marker noise for validation-only runs.

**Bootstrap** (once per org): `deploy_component=bootstrap` registers env × component plans — `scripts/circleci/trigger-bootstrap-environments.sh`.

---

## Operator checklist

1. Merge/fix on `dev` → promote through `staging` → `main` (lane policy).
2. On the **SHA you will ship**, open CircleCI → **Trigger Pipeline** (or Deploys UI).
3. Set **one** `deploy_component` + `deploy_environment`; run with `dry_run=true`.
4. Re-run with `dry_run=false` for test; confirm marker + validation in [Deploys](https://app.circleci.com/deploys/environments).
5. Prod only from `main` with evidence; confirm marker shows `target_version` = that SHA.

Local preflight:

```bash
pnpm run release:check -- --environment test --service <core|gateway|...>
pnpm run check:deployment-policy
pnpm run check:external-hosting
```

---

## Anti-patterns

- Push-triggered deploys (any host or workflow).
- One release job that publishes gateway + core workers + both Pages apps.
- Treating Vercel/Netlify PR checks as merge gates.
- Prod release without a prior test marker / evidence URL for the same component.

See also: [`cloudflare-platform-strategy.md`](./cloudflare-platform-strategy.md), [`github-pr-checks-interpretation.md`](./github-pr-checks-interpretation.md).
