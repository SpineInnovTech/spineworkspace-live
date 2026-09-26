# IntegrateWise — Approved Endpoint Map

> **Authority:** Nirmal (Founder)
> **Last updated:** 2026-05-29
> **Status:** LOCKED — this is the canonical DNS and routing source of truth.
>
> Rule: Only expose routes that map to **product meaning**, **customer access**,
> or **documented external integration surfaces**. Everything else stays private
> behind gateway, loader, MCP, and governed Cloudflare ingress.

---

## Production — Public

| Domain                        | Worker                             | Role                                             | Auth                         |
| ----------------------------- | ---------------------------------- | ------------------------------------------------ | ---------------------------- |
| `spineworkspace.com`            | marketing/site worker              | Main website, canonical public brand surface     | Public                       |
| `www.spineworkspace.com`        | redirect → apex                    | Canonical web alias                              | Public                       |
| `app.spineworkspace.com`        | CF Pages — `integratewise` project | Frontend workspace app                           | Public, Spine DB auth        |
| `admin.spineworkspace.com`      | `integratewise-admin`              | Admin console                                    | Public, authenticated        |
| `gateway.spineworkspace.com`    | `integratewise-gateway`            | Primary external ingress / API gateway           | Public                       |
| `mcp.spineworkspace.com`        | `integratewise-mcp-connector`      | MCP connector surface                            | Public                       |
| `think.spineworkspace.com`      | `integratewise-think`              | AI reasoning / proposal surface                  | Public, partner-controlled   |
| `knowledge.spineworkspace.com`  | `integratewise-knowledge`          | Knowledge / query surface                        | Public or authenticated      |
| `hooks.spineworkspace.com`      | `integratewise-loader`             | Webhooks / inbound ingestion entrypoint          | Public, machine ingress only |
| `files.spineworkspace.com`      | `integratewise-store`              | File / object access layer                       | Public or signed-access      |
| `spine.spineworkspace.com`      | `integratewise-spine`              | Spine runtime surface (if intentionally exposed) | Public, tightly controlled   |
| `continuity.spineworkspace.com` | `integratewise-continuity`         | Continuity product / API surface                 | Public, tightly controlled   |

## Production — Optional Controlled

| Domain                          | Worker                 | Role                                           | Auth                                 |
| ------------------------------- | ---------------------- | ---------------------------------------------- | ------------------------------------ |
| `iqhub.spineworkspace.com`        | `integratewise-iq-hub` | Intelligence hub (if productized)              | Public if productized; else internal |
| `customerzero.spineworkspace.com` | `continurityops`       | Customer zero / dogfooding surface (canonical) | Public, access-controlled            |

> `customer0.spineworkspace.com` (`cus0`) — **retire or redirect to `customerzero.spineworkspace.com`**.
> Two routes for the same surface is noise. Pick one canonical name.

---

## Staging — Private Only

All staging routes must be:

- Access-controlled (auth required)
- `X-Robots-Tag: noindex` header set
- Not linked from any public surface

| Domain                                | Worker                             | Role                     |
| ------------------------------------- | ---------------------------------- | ------------------------ |
| `staging-admin.spineworkspace.com`      | `integratewise-admin-staging`      | Admin staging            |
| `staging-api.spineworkspace.com`        | `integratewise-gateway-staging`    | Gateway staging          |
| `staging-hooks.spineworkspace.com`      | `integratewise-loader-staging`     | Loader / webhook staging |
| `staging-files.spineworkspace.com`      | `integratewise-store-staging`      | File layer staging       |
| `staging-normalizer.spineworkspace.com` | `integratewise-normalizer-staging` | Normalizer staging       |

---

## SEO / Public Docs

| Domain                                                      | Purpose                                                        | Status      |
| ----------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `docs.spineworkspace.com`                                     | Public product docs, architecture explainers, API overviews    | Build out   |
| `platform.spineworkspace.com`                                 | Public platform overview / solution architecture / product map | Build out   |
| `spine.spineworkspace.com` or `/spine` on main site           | Public Spine doctrine and architecture overview                | Build out   |
| `continuity.spineworkspace.com` or `/continuity` on main site | Public continuity concept page                                 | Build out   |
| `/about` on main site                                       | Founder, company, mission entity page                          | Build out   |
| `developers.spineworkspace.com`                               | Developer-facing integration docs                              | When mature |

---

## Internal-Only — No Public Domain

These workers must **not** get public custom domains or `workers.dev` routes.
They are implementation details behind gateway, MCP, loader, or other controlled surfaces.

| Worker                                         | Why internal                                                      |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| `integratewise-bff`                            | Frontend-facing API is gateway. BFF is internal aggregation only. |
| `integratewise-normalizer` (raw routes)        | Pipeline infrastructure, not a public product noun.               |
| `integratewise-pipeline`                       | Spine write path — internal only.                                 |
| `integratewise-connector`                      | OAuth token holder — never public.                                |
| `integratewise-connector-sync`                 | Sync orchestration — internal.                                    |
| `integratewise-govern`                         | HITL / approval queue — internal, reached via gateway.            |
| `integratewise-act`                            | Action execution — internal, reached via gateway.                 |
| `integratewise-intelligence`                   | Schema AI — internal, reached via gateway.                        |
| `integratewise-webhook-ingress`                | Reached via `hooks.spineworkspace.com` (loader).                    |
| `integratewise-workflow`                       | Cloudflare Workflows/Queues orchestration — internal (NOT n8n).   |
| `integratewise-billing`                        | Stripe/Razorpay — internal, reached via gateway.                  |
| `integratewise-tenants`                        | Tenant management — internal.                                     |
| `integratewise-hermes`                         | Hermes agent — internal service binding.                          |
| `integratewise-l2`                             | Entity 360 / cognitive overlay — internal.                        |
| `integratewise-store` (internal routes)        | Public facade only via `files.spineworkspace.com`.                  |
| `integratewise-admin` (internal routes)        | Public facade only via `admin.spineworkspace.com`.                  |
| `agents-starter` and all agent/runtime workers | Orchestration details, not public platform entities.              |
| Memory plumbing, session workers, watchers     | Governed write paths — Cloudflare-internal only.                  |
| `integratewise-spine-v2`                       | Deprecated — consolidated into pipeline in v3.6.                  |
| `integratewise-agents`                         | Deprecated — consolidated into intelligence in v3.6.              |

---

## Naming Corrections Required

| Current (wrong)                                                | Approved (correct)                                 | Action             |
| -------------------------------------------------------------- | -------------------------------------------------- | ------------------ |
| `mc1p.spineworkspace.com`                                        | `mcp-tools.spineworkspace.com` or retire to internal | Rename or remove   |
| `normalizerp.spineworkspace.com`                                 | `normalizer.spineworkspace.com` (if production)      | Rename             |
| `normalizer.spineworkspace.com` (currently staging)              | `staging-normalizer.spineworkspace.com`              | Swap               |
| `customer0.spineworkspace.com` + `customerzero.spineworkspace.com` | Keep `customerzero.spineworkspace.com` only          | Retire `customer0` |
| `api.integratewise.online` (`hub-api-prod`)                    | Migrate to `gateway.spineworkspace.com`              | Retire `.online`   |

---

## Frontend Deployment Rule (locked)

| Target                            | Automation                                                    | Who promotes to prod                 |
| --------------------------------- | ------------------------------------------------------------- | ------------------------------------ |
| `app.spineworkspace.com` (CF Pages) | Preview only — never `--branch=main` or `--branch=production` | **Nirmal manually** via CF dashboard |
| CF Workers (backend)              | CI with explicit instruction only                             | CI / Nirmal                          |

---

## Summary — Final Approved Set

**Production public:**
`spineworkspace.com`, `www.spineworkspace.com`, `app.spineworkspace.com`,
`admin.spineworkspace.com`, `gateway.spineworkspace.com`, `mcp.spineworkspace.com`,
`think.spineworkspace.com`, `knowledge.spineworkspace.com`, `hooks.spineworkspace.com`,
`files.spineworkspace.com`, `spine.spineworkspace.com`, `continuity.spineworkspace.com`

**Optional controlled production:**
`iqhub.spineworkspace.com`, `customerzero.spineworkspace.com` (one canonical route only)

**Staging only:**
`staging-admin.spineworkspace.com`, `staging-api.spineworkspace.com`,
`staging-hooks.spineworkspace.com`, `staging-files.spineworkspace.com`,
`staging-normalizer.spineworkspace.com`

**SEO / public docs:**
`docs.spineworkspace.com`, `platform.spineworkspace.com`,
plus `/spine`, `/continuity`, `/about`, `/faq` on main site

**Internal-only:**
All remaining workers — no public domain, no `workers.dev` route.
