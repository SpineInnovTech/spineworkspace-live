# API Route Map

**Source of truth:** `services/gateway/src/index.ts` (route table + special-case routing in `fetch()`), plus `services/gateway/wrangler.toml` service bindings.

All public API ingress goes through Gateway.

## Route table (from `ROUTES`)

| Path prefix                          | Target           | Worker / handler              |
| ------------------------------------ | ---------------- | ----------------------------- |
| `/api/v1/billing`                    | INTERNAL_BILLING | billing (in-process)          |
| `/api/v1/tenants`                    | INTERNAL_TENANTS | tenants (in-process)          |
| `/api/v1/support`                    | INTERNAL_SUPPORT | admin-backed support handlers |
| `/api/v1/analytics`                  | BFF              | integratewise-bff             |
| `/api/v1/agents`                     | INTELLIGENCE     | integratewise-intelligence    |
| `/api/v1/connectors`                 | CONNECTOR        | integratewise-connector       |
| `/api/v1/connector`                  | CONNECTOR        | integratewise-connector       |
| `/api/v1/pipeline`                   | PIPELINE         | integratewise-pipeline        |
| `/api/v1/intelligence`               | INTELLIGENCE     | integratewise-intelligence    |
| `/api/v1/cognitive/spine`            | PIPELINE         | integratewise-pipeline        |
| `/api/v1/cognitive/evidence`         | BFF              | integratewise-bff             |
| `/api/v1/cognitive/memories`         | KNOWLEDGE        | integratewise-knowledge       |
| `/api/v1/cognitive/signals`          | INTELLIGENCE     | integratewise-intelligence    |
| `/api/v1/cognitive/think`            | INTELLIGENCE     | integratewise-intelligence    |
| `/api/v1/cognitive/act`              | INTELLIGENCE     | integratewise-intelligence    |
| `/api/v1/cognitive/govern`           | INTELLIGENCE     | integratewise-intelligence    |
| `/api/v1/cognitive/context-to-truth` | INTELLIGENCE     | integratewise-intelligence    |
| `/api/v1/cognitive/hitl`             | BFF              | integratewise-bff             |
| `/api/v1/brainstorm`                 | INTELLIGENCE     | integratewise-intelligence    |
| `/api/v1/knowledge`                  | KNOWLEDGE        | integratewise-knowledge       |
| `/api/v1/workspace`                  | BFF              | integratewise-bff             |
| `/api/v1/cognitive/twin`             | INTELLIGENCE     | integratewise-intelligence    |
| `/api/v1/cognitive/insights`         | INTELLIGENCE     | integratewise-intelligence    |
| `/api/v1/cognitive/audit`            | BFF              | integratewise-bff             |
| `/api/v1/cognitive/agents`           | INTELLIGENCE     | integratewise-intelligence    |
| `/api/v1/l2`                         | L2               | integratewise-l2              |
| `/ws`                                | BFF              | integratewise-bff             |
| `/sse`                               | BFF              | integratewise-bff             |
| `/stream`                            | BFF              | integratewise-bff             |
| `/admin`                             | INTERNAL_ADMIN   | admin (in-process)            |
| `/oauth`                             | INTERNAL_TENANTS | tenants (in-process)          |
| `/webhooks/slack-workflow`           | WEBHOOK_INGRESS  | integratewise-webhook-ingress |
| `/webhooks/slack/interactivity`      | WEBHOOK_INGRESS  | integratewise-webhook-ingress |
| `/webhooks/billing`                  | INTERNAL_BILLING | billing (in-process)          |
| `/webhooks`                          | WEBHOOK_INGRESS  | integratewise-webhook-ingress |

## Special ingress rules (outside `ROUTES`)

- **Public support ingress** (`POST /api/v1/public/contact`, `POST /api/v1/public/newsletter`) bypasses Gateway JWT and rewrites into the admin service support handlers.
- **Authenticated support ingress** (`/api/v1/support/*`) uses normal Gateway JWT + tenant resolution, then rewrites into the admin service support handlers with `x-user-id` and `x-user-email`.
- **MCP public endpoints** (`/tools`, `/invoke`, `/mcp`, `/sessions`, `/config`, `/v1/mcp/*`) bypass Gateway JWT and are routed to `CONNECTOR`, where `mcp-connector` enforces MCP key/JWT.
- **Webhook verification** is performed in Gateway. Billing/Stripe/Razorpay are routed to billing service; all other verified providers route to `WEBHOOK_INGRESS`.
- If `WEBHOOK_INGRESS` is unavailable, webhook routing falls back to `CONNECTOR`.

## Canonical support endpoints

### Public

- `POST /api/v1/public/contact`
- `POST /api/v1/public/newsletter`

### Authenticated

- `POST /api/v1/support/tickets`
- `POST /api/v1/support/feedback`
- `POST /api/v1/support/csat`
- `POST /api/v1/support/nps`
- `GET /api/v1/support/me`

## Auth headers (from `CLAUDE.md`)

| Header            | Required | Purpose                    |
| ----------------- | -------- | -------------------------- |
| Authorization     | Yes      | Bearer JWT (Supabase PKCE) |
| x-tenant-id       | Yes      | Tenant isolation           |
| x-view-context    | No       | Domain context (CTX_CS...) |
| x-idempotency-key | Writes   | Prevent duplicates         |
| x-approval-token  | Actions  | Govern gate token          |
