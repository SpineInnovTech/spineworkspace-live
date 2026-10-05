# CircleCI Deploy — environment setup (dev, test, prod)

Canonical names match `.circleci/config.yml` (`deploy_environment`) and deploy markers (`--environment-name`). **Datadog monitors must use the same `env` tag values.**

Manifest: [`.circleci/deploy-environments.json`](../../.circleci/deploy-environments.json)

## 1. Create environment integrations (org)

**Agent path (preferred):** from a linked checkout with Write-scoped `circleci` auth:

```bash
bash scripts/circleci/trigger-bootstrap-environments.sh main
# wait for green, then:
bash scripts/circleci/verify-deploy-environments.sh
```

That fires `deploy_component=bootstrap`, which runs `circleci run release plan` for **dev**, **test**, and **prod** (registers environments; no publish).

**UI path:** if bootstrap is unavailable:

1. Open [Org → Deploys → Environments](https://app.circleci.com/deploys/environments).
2. For each row below, choose **Create Environment Integration**:
   - Type: **Custom**
   - Name: exactly as listed (case-sensitive for markers)

| Name | Description |
|------|-------------|
| `dev` | Remote dev-profile Cloudflare deploys |
| `test` | Customer-zero / test lane |
| `prod` | Production (guarded releases) |

3. Save each integration.

## 2. Optional — promotion hierarchy

1. [Project → Deploys](https://app.circleci.com/settings/project/gh/SpineInnovLabs/spineworkspace-live/deploys) → **Environment Hierarchy**.
2. Set order: **dev → test → prod** (matches `promotion_order` in the manifest).

## 3. Components (Deploys UI)

Create or confirm components **`services`**, **`gateway`**, **`pages`** when wiring the Deploys UI to this repo. Names must match `deploy_component` and marker `--component-name`.

## 4. Datadog tags (validation)

Per environment and component, monitors that drive release validation need:

- `env`: `dev` | `test` | `prod`
- `component_name`: `services` | `gateway` | `pages`
- `signal_name`: `spineworkspace-deploy`

## 5. Manual release pipeline (already in config)

Trigger **Trigger Pipeline** on `main` with parameters, for example:

- `deploy_component`: `gateway`
- `deploy_environment`: `test`
- `dry_run`: `true` (default) until ready to publish

Trace: SPINE-OPS
