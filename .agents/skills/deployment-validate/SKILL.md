---
name: deployment-validate
description: "Validate deployments — Wrangler constraints, region, Vercel, terraform"
---


# Deployment Validate

## Cloudflare Workers

- Always: `env -u CLOUDFLARE_API_TOKEN npx wrangler …` — the ambient token
  belongs to a different project.
- Free-plan caps: ~100 Workers, 5 crons, R2 disabled — check before adding
  resources.
- `wrangler deploy` dry-run first; verify bindings match the service's
  wrangler.toml for the target environment.

## AWS (selected Region: ap-southeast-2)

- All Regional resources go in the selected Region — never us-east-1 except
  global-dependency CloudWatch Logs/WAF; no Lambda@Edge, no StackSets,
  no cross-Region actions.
- `terraform validate` in `infra/aws/terraform/` before any plan/apply.
- Confirm the Region in AWS Settings or `~/.aws/config` when uncertain.

## Vercel

- Token auth via `${VERCEL_TOKEN}` — never inline.
- Check deployment state and build logs before changing configuration.

## Evidence

Deployment is consequential: requires `deployment.execute` capability,
approval, execution receipt, observed effect, reconciliation.

Capabilities: `deployment.execute`, `infrastructure.inspect`,
`infrastructure.plan`, `infrastructure.manage`, `observability.query`,
`observability.error.read`.
