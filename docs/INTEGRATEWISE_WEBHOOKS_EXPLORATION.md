# Historical Webhooks Worker Reference

> Archive note: this page describes a legacy `integratewise-webhooks` Worker that existed outside the live monorepo runtime. Use it only as historical context. Current operational webhook truth lives in `integratewise-live`.

## Current Operational Truth

Use these live-owned locations first:

| Concern                               | Current source                                         |
| ------------------------------------- | ------------------------------------------------------ |
| Webhook routing and provider coverage | [WEBHOOKS_AND_SLACK_APP.md](WEBHOOKS_AND_SLACK_APP.md) |
| Secret storage and binding strategy   | [SECRETS_STORE_SETUP.md](SECRETS_STORE_SETUP.md)       |
| Gateway ingress and routing           | `services/gateway`                                     |
| Dedicated webhook receiver            | `services/webhook-ingress`                             |
| Connector and loader processing       | `services/connector`, `services/loader`                |

Do not use this page as the status page for currently active webhook registrations or traffic.

## Legacy Worker Snapshot

Historically there was a standalone Worker named `integratewise-webhooks` inside the retired `integratewise-ai-workspace-temp` monorepo.

| Item            | Historical value                                           |
| --------------- | ---------------------------------------------------------- |
| Repo            | `integratewise-ai-workspace-temp`                          |
| Path            | `apps/integratewise-webhooks/`                             |
| Runtime role    | Standalone webhook ingress with provider-specific handlers |
| Forward target  | `CORE_ENGINE_URL` in the old stack                         |
| Storage helpers | KV for idempotency, queue for dead-letter handling         |

### Historical Capabilities

- 30+ webhook endpoints across billing, collaboration, CMS, and internal automation flows
- Provider-specific signature verification when the corresponding secret was configured
- Dead-letter queue support for failed deliveries
- Forwarding behavior into the old core-engine path

### Historical Secrets And Bindings

The old worker used names such as:

- `STRIPE_WEBHOOK_SECRET`
- `HUBSPOT_WEBHOOK_SECRET`
- `SLACK_SIGNING_SECRET`
- `AI_RELAY_WEBHOOK_SECRET`
- `WEBFLOW_WEBHOOK_SECRET`
- `WEBFLOW_API_KEY`

These names are still useful as migration references, but the live source of truth for bindings is now the live repo and Cloudflare configuration documented from it.

## Migration Rule

- Reuse historical secret names only if they match the live naming scheme and are documented in live-owned docs.
- If a secret still exists only on the legacy worker, copy its value into the live Secrets Store strategy and record the live binding destination.
- Do not treat the legacy worker deployment as a fallback architecture plan for the current product.

## Why This Doc Still Exists

This page is retained because the historical worker may still explain:

- why certain webhook secret names exist in Cloudflare
- why older notes mention a separate `integratewise-webhooks` surface
- how a legacy queue/KV pattern informed the current webhook ingress design

For anything current, use the live services and docs listed above.
