# Production Service Runtime Map

**Purpose:** Canonical runtime map for production wiring — what is directly routed by Gateway vs what is componentized, background, or external.

**Source of truth:**

- `services/gateway/src/index.ts`
- `services/gateway/wrangler.toml`
- `services/connector/src/index.ts`
- `services/pipeline/src/index.ts`
- `services/intelligence/src/index.ts`
- `scripts/deploy-all-workers.sh`

---

## 1) Runtime shape (production)

IntegrateWise uses a **consolidated runtime**:

- **Public ingress:** `integratewise-gateway`
- **Gateway-bound workers:** `CONNECTOR`, `PIPELINE`, `INTELLIGENCE`, `KNOWLEDGE`, `BFF`, `L2`, `WEBHOOK_INGRESS`
- **Gateway internal handlers:** `admin`, `billing`, `tenants`

This means not every folder under `services/` is a direct Gateway route target.

---

## 2) Gateway ingress map (live routing)

### 2.1 Route table (`ROUTES`)

| Path prefix                          | Target           | Runtime destination               |
| ------------------------------------ | ---------------- | --------------------------------- |
| `/api/v1/billing`                    | INTERNAL_BILLING | `billing` (in-process in Gateway) |
| `/api/v1/tenants`                    | INTERNAL_TENANTS | `tenants` (in-process in Gateway) |
| `/api/v1/analytics`                  | BFF              | `integratewise-bff`               |
| `/api/v1/agents`                     | INTELLIGENCE     | `integratewise-intelligence`      |
| `/api/v1/connectors`                 | CONNECTOR        | `integratewise-connector`         |
| `/api/v1/connector`                  | CONNECTOR        | `integratewise-connector`         |
| `/api/v1/pipeline`                   | PIPELINE         | `integratewise-pipeline`          |
| `/api/v1/intelligence`               | INTELLIGENCE     | `integratewise-intelligence`      |
| `/api/v1/cognitive/spine`            | PIPELINE         | `integratewise-pipeline`          |
| `/api/v1/cognitive/evidence`         | BFF              | `integratewise-bff`               |
| `/api/v1/cognitive/memories`         | KNOWLEDGE        | `integratewise-knowledge`         |
| `/api/v1/cognitive/signals`          | INTELLIGENCE     | `integratewise-intelligence`      |
| `/api/v1/cognitive/think`            | INTELLIGENCE     | `integratewise-intelligence`      |
| `/api/v1/cognitive/act`              | INTELLIGENCE     | `integratewise-intelligence`      |
| `/api/v1/cognitive/govern`           | INTELLIGENCE     | `integratewise-intelligence`      |
| `/api/v1/cognitive/context-to-truth` | INTELLIGENCE     | `integratewise-intelligence`      |
| `/api/v1/cognitive/hitl`             | BFF              | `integratewise-bff`               |
| `/api/v1/brainstorm`                 | INTELLIGENCE     | `integratewise-intelligence`      |
| `/api/v1/knowledge`                  | KNOWLEDGE        | `integratewise-knowledge`         |
| `/api/v1/workspace`                  | BFF              | `integratewise-bff`               |
| `/api/v1/cognitive/twin`             | INTELLIGENCE     | `integratewise-intelligence`      |
| `/api/v1/cognitive/insights`         | INTELLIGENCE     | `integratewise-intelligence`      |
| `/api/v1/cognitive/audit`            | BFF              | `integratewise-bff`               |
| `/api/v1/cognitive/agents`           | INTELLIGENCE     | `integratewise-intelligence`      |
| `/api/v1/l2`                         | L2               | `integratewise-l2`                |
| `/ws`                                | BFF              | `integratewise-bff`               |
| `/sse`                               | BFF              | `integratewise-bff`               |
| `/stream`                            | BFF              | `integratewise-bff`               |
| `/admin`                             | INTERNAL_ADMIN   | `admin` (in-process in Gateway)   |
| `/oauth`                             | INTERNAL_TENANTS | `tenants` (in-process in Gateway) |
| `/webhooks/slack-workflow`           | WEBHOOK_INGRESS  | `integratewise-webhook-ingress`   |
| `/webhooks/slack/interactivity`      | WEBHOOK_INGRESS  | `integratewise-webhook-ingress`   |
| `/webhooks/billing`                  | INTERNAL_BILLING | `billing` (in-process in Gateway) |
| `/webhooks`                          | WEBHOOK_INGRESS  | `integratewise-webhook-ingress`   |

### 2.2 Special-case ingress rules (outside `ROUTES`)

- **MCP public entrypoints** (`/tools`, `/invoke`, `/mcp`, `/sessions`, `/config`, `/v1/mcp/*`) bypass Gateway JWT and route through `CONNECTOR`, where `mcp-connector` enforces MCP key/JWT.
- **Webhook verification** runs in Gateway first. Billing/Stripe/Razorpay go to billing service; other verified providers are routed to `WEBHOOK_INGRESS`.
- If `WEBHOOK_INGRESS` is not bound, webhook routing falls back to `CONNECTOR`.

---

## 3) Consolidated workers and hidden component services

These services are actively used in production but usually **inside** consolidated hosts:

| Consolidated host            | Internal components used at runtime                     |
| ---------------------------- | ------------------------------------------------------- |
| `integratewise-connector`    | `loader`, `mcp-connector`, `store`                      |
| `integratewise-pipeline`     | `normalizer`, `spine-v2`                                |
| `integratewise-intelligence` | `think`, `act`, `govern`, `agents` (+ cognitive routes) |

So component services are not gone; they are composed behind fewer public worker front doors.

---

## 4) Services not routed as Gateway ingress

These are used differently:

- `connector-sync`: scheduled + queue worker (`connector-sync` queue), not fronted by Gateway path prefixes.
- `python-intelligence`: external FastAPI runtime (`services/python-intelligence/main.py`), called by workers via `PYTHON_INTELLIGENCE_URL`.
- Standalone deployments like `mcp-connector`, `normalizer`, `spine-v2`, `loader`, `act`, `govern`, `agents`, `store` can still exist operationally, but primary product ingress is through consolidated workers.

---

## 5) Operational counts (current repo/runtime)

- `services/` directories in repo: **22**
- Workers listed in deploy script (`scripts/deploy-all-workers.sh`): **21**
- Gateway external service bindings in production config: **7**
- Gateway internal in-process services: **3**

This is expected under consolidation: **many service modules, fewer ingress workers**.

---

## 6) Production guardrails

When adding/changing runtime behavior:

1. If a route must be public, wire it in Gateway first.
2. If adding webhook providers, update:
   - Gateway verifier allowlist/signature logic
   - Gateway webhook routing allowlist
   - `webhook-ingress` handler endpoint(s)
3. Keep `docs/API_ROUTES.md` and this runtime map in sync with `services/gateway/src/index.ts`.
