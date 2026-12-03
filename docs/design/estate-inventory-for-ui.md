# Estate inventory for the UI — every tool and every piece of infrastructure

Date: 2026-12-02
Status: inventory + UI mapping. No screen implemented.
Purpose: the Platform UI must enumerate **our** estate from its canonical sources, not a hand-written list. This is the
inventory each screen reads and the file that owns it.

---

## 1. Host connectors — 9

Source: `config/connectors/catalog-curation.json` → `aiHosts` (curated 2026-11-25).

| # | Host connector | Credential owner |
| --- | --- | --- |
| 1 | ChatGPT | host |
| 2 | Claude | host |
| 3 | Gemini | host |
| 4 | Cursor | host |
| 5 | GitHub Copilot | host |
| 6 | Microsoft 365 Copilot | host |
| 7 | Windsurf | host |
| 8 | Perplexity | host |
| 9 | Grok | host |

All nine are `auth_owner = host`, `transport = host-bridge`: Spine stores no credential and reuses the host's consent.
The Connect screen lists these nine **first**, above integrations, each reading "authorised in <host>".

Do not confuse them with the **39 discovered hosts** in `config/hosts/registry.json` (all at evidence level 1,
lifecycle `discovered`) or the **20 extractor adapters** in `config/hosts/host-adapters.json`. Discovery is not support,
and support is not connection. The UI shows the nine as connectable and the other thirty as catalogue-only.

## 2. Integrations and connectors — 191 curated

Source: same file → `connectors` (Salesforce, HubSpot, Pipedrive, Zoho CRM, Freshsales, Close, Dynamics 365, Attio, …).

Displayed per connector: category, provider, auth class (OAuth / managed / webhook-key), provisioning plane, evidence
level, and the connection ladder `catalogue → authorised → connected → syncing → synced`.

## 3. MCP

| Thing | Count | Source | UI surface |
| --- | --- | --- | --- |
| Curated MCP servers | 15 | `catalog-curation.json` → `mcpServers` (filesystem, fetch, memory, github, slack, postgresql, brave-search, sentry, notion, stripe, playwright, hex, bigquery, coupler, cdata) | MCP catalogue |
| Registered MCP servers | 94 | `config/capabilities/mcp-global.json` → `servers` | MCP registry, per-tenant pool |
| Public Spine Network tools | 29 | `services/mcp-connector` contract | MCP server detail, tool list |
| Internal engineering MCPs | 11 | `catalog-curation.json` → `internalEngineering` | Developer Center (operator-visible only) |

MCP screens use the six-badge ladder: `available → installed → authorised → connected → tool-verified → execution ready`.

## 4. Platform services and runtime

| Thing | Count | Source | UI surface |
| --- | --- | --- | --- |
| Declared services | 44 | `services/gateway/src/operations/service-inventory.generated.json` via `GET /api/v1/operations/services` (`runtimeVerification: "unverified"`, no health field by contract) | Services management, Platform overview |
| Observed Workers | 57 (48 platform-prefixed) | Cloudflare readback | Estate, Applications |
| Capabilities | `config/capabilities/capability-registry.json` | registry | Capability manager |
| Agent client formats | 4 (`claude-code`, `cursor`, `vscode`, `opencode`) | `config/capabilities/agent-clients.json` | AI hosts, config renderer |

## 5. Cloudflare infrastructure, observed 2026-12-02

| Resource | Count | UI state |
| --- | --- | --- |
| Workers | 57 | observed |
| D1 databases | 10 | observed |
| KV namespaces | 19 | observed |
| Queues | 30 | observed |
| Durable Object namespaces | 22 | observed |
| Workflows | 3 | observed |
| AI Gateways | 3 | observed |
| Vectorize indexes | 2 | observed |
| Hyperdrive configs | 2 | observed |
| **R2 buckets** | — | **not readable (token 403)** — render "not observed", never empty-green |

## 6. Where each screen reads from

| Screen | Primary source | Must show |
| --- | --- | --- |
| Connect (onboarding) | catalog curation → `aiHosts` + `connectors` | 9 hosts first, then 191 integrations |
| Hosts | `config/hosts/registry.json` (39) + `host-adapters.json` (20) | supported vs discovered, evidence level |
| Connector catalogue | curated 191 + tenant connection state | ladder badge, owner, expiry |
| MCP catalogue / pool | 15 curated, 94 registered, tenant pool | six badges, tenant scope in the title |
| Capabilities | capability registry + tenant activation | which connector each capability needs |
| Services | 44 declared + observed readback | declared / observed / executed label, drift |
| Estate | Cloudflare readback | version, deployed-at, bindings, dependencies, observation time |
| Data infrastructure | the counts in §5 | capacity, ownership, "not readable" where true |
| Developer Center | 29 public tools, 11 internal MCPs, API registry | separate customer vs operator visibility |

## 6a. Configuration Management (missing before this revision)

Configuration is not "settings". It is a versioned artefact with a lifecycle, and the backend already implements it:
`/api/v1/configuration-lifecycle` with `versions`, `versions/{cfg_id}`, `/validate`, `/impact`, `/apply`, `/rollback`,
`/audit`, plus `active`, `drafts` and `observe`.

Sources it manages:

| Source | What it configures |
| --- | --- |
| `config/base.yaml`, `config/config.yaml` | platform base and effective configuration |
| `config/environments/` | per-environment overlays (local, dev, test, prod) |
| `config/applications/` | application registry and per-app configuration |
| `config/profiles/` | tool and capability profiles |
| `config/capabilities/` | capability bindings, MCP registry, agent clients |
| `config/connectors/` | connector catalogue, provisioning planes, curation rules |
| `config/deployments/` | Workers Builds bindings, deployment ownership, release topology |
| `config/governance/` | policies, approvals, execution permissions |
| `config/fabric/` | manifests, lenses, views, discovery for context projections |
| `config/hosts/` | host registry and extractor adapters |
| `config/marketplace/`, `config/auth/`, `config/services/`, `config/packages/`, `config/schemas/` | package and distribution surfaces |
| `config/infrastructure-config-inventory.json`, `config/platform-bindings.yaml`, `config/product-surfaces.json` | what exists where, and what each surface is bound to |

Screens: Drafts · Version detail · Diff against active · Validate · **Impact** (blast radius: which services, hosts,
tenants and capabilities change) · Apply · Rollback · Audit trail · Observe (active vs observed drift).

State model, and the UI must show which one it is in: `draft → validated → impact-reviewed → applied → active`, with
`rolled-back` and `drift-detected` as first-class outcomes. Apply is an approval-gated operation, never a save button.

## 7. Rules for the UI

1. **Counts come from the source file or API, never hard-coded.** A screen that prints "9" reads `aiHosts`.
2. **Three levels always labelled:** declared, observed, executed — with observation time on observed data.
3. **Discovery ≠ support ≠ connection.** 39 hosts discovered, 9 host connectors supported, N connected per tenant.
4. **Absence has a reason.** R2 shows "not readable (403)", an unexecuted capability shows "authorised, unexecuted".
5. **Tenant scope in the title** of every pool, catalogue and key screen — "Acme's MCP Pool", not "MCP Pool".
