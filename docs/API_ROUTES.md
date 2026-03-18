# API Route Map

**Source of truth:** `services/gateway/src/index.ts` — `ROUTES` array and `routeRequest()`.

All requests go through the Gateway. Path prefix → target (service binding or internal app).

## Route table (from code)

| Path prefix                                                   | Target           | Worker / handler                                                         |
| ------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------ |
| `/api/v1/billing`                                             | INTERNAL_BILLING | billing (in-process)                                                     |
| `/api/v1/analytics`                                           | BFF              | integratewise-bff                                                        |
| `/api/v1/agents`                                              | INTELLIGENCE     | integratewise-intelligence                                               |
| `/api/v1/connectors`                                          | CONNECTOR        | integratewise-connector                                                  |
| `/api/v1/connector`                                           | CONNECTOR        | integratewise-connector                                                  |
| `/api/v1/pipeline`                                            | PIPELINE         | integratewise-pipeline                                                   |
| `/api/v1/intelligence`                                        | INTELLIGENCE     | integratewise-intelligence                                               |
| `/api/v1/cognitive/spine`                                     | PIPELINE         | integratewise-pipeline                                                   |
| `/api/v1/cognitive/evidence`                                  | BFF              | integratewise-bff                                                        |
| `/api/v1/cognitive/memories`                                  | KNOWLEDGE        | integratewise-knowledge                                                  |
| `/api/v1/cognitive/signals`                                   | INTELLIGENCE     | integratewise-intelligence                                               |
| `/api/v1/cognitive/think`                                     | INTELLIGENCE     | integratewise-intelligence                                               |
| `/api/v1/cognitive/act`                                       | INTELLIGENCE     | integratewise-intelligence                                               |
| `/api/v1/cognitive/govern`                                    | INTELLIGENCE     | integratewise-intelligence                                               |
| `/api/v1/cognitive/context-to-truth`                          | INTELLIGENCE     | integratewise-intelligence                                               |
| `/api/v1/cognitive/hitl`                                      | BFF              | integratewise-bff                                                        |
| `/api/v1/brainstorm`                                          | INTELLIGENCE     | integratewise-intelligence                                               |
| `/api/v1/knowledge`                                           | KNOWLEDGE        | integratewise-knowledge                                                  |
| `/api/v1/workspace`                                           | BFF              | integratewise-bff                                                        |
| `/api/v1/cognitive/twin`                                      | INTELLIGENCE     | integratewise-intelligence                                               |
| `/api/v1/cognitive/insights`                                  | INTELLIGENCE     | integratewise-intelligence                                               |
| `/api/v1/cognitive/audit`                                     | BFF              | integratewise-bff                                                        |
| `/api/v1/cognitive/agents`                                    | INTELLIGENCE     | integratewise-intelligence                                               |
| `/api/v1/l2`                                                  | L2               | integratewise-l2                                                         |
| `/ws`                                                         | BFF              | integratewise-bff                                                        |
| `/sse`                                                        | BFF              | integratewise-bff                                                        |
| `/stream`                                                     | BFF              | integratewise-bff                                                        |
| `/admin`                                                      | INTERNAL_ADMIN   | admin (in-process)                                                       |
| `/webhooks/billing`, `/webhooks/stripe`, `/webhooks/razorpay` | INTERNAL_BILLING | billing (in-process)                                                     |
| `/webhooks/*` (all other)                                     | CONNECTOR        | integratewise-connector (Loader: 20+ connectors, signature verification) |

Service bindings are defined in `services/gateway/wrangler.toml`.

## Auth headers (from CLAUDE.md)

| Header            | Required | Purpose                    |
| ----------------- | -------- | -------------------------- |
| Authorization     | Yes      | Bearer JWT (Supabase PKCE) |
| x-tenant-id       | Yes      | Tenant isolation           |
| x-view-context    | No       | Domain context (CTX_CS...) |
| x-idempotency-key | Writes   | Prevent duplicates         |
| x-approval-token  | Actions  | Govern gate token          |
