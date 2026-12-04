# Catalogue reconciliation — curated 191 · provisioned · served 51

**Status:** Phase 2 artefact (Platform plan v2.2). Measured 2026-12-03. Read-only.
**Decision context:** D2 — the connector catalogue stays public, but only allowlisted **published metadata**. Tenant
connections, configurations, internal integrations and credentials are private.

## 1. The three counts

| Source                                    | Where                                                        | Count                    |
| ----------------------------------------- | ------------------------------------------------------------ | ------------------------ |
| Curated connectors                        | `config/connectors/catalog-curation.json` → `connectors[]`   | **191**                  |
| Curated MCP servers / AI hosts / internal | same file                                                    | 15 / 9 / 11 (3 excluded) |
| Provisioned MCP servers                   | `apps/platform/lib/catalog/provisioned-catalog.generated.ts` | **94**                   |
| Provisioned AI hosts                      | same                                                         | **18**                   |
| Provisioned capabilities                  | same                                                         | **185**                  |
| Served connectors                         | `GET /api/v1/connectors/catalog` (public, 200)               | **51**                   |

## 2. What the difference actually is

| Comparison                 | Result                                                                                                                                   |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Served but **not** curated | **10** — `anthropic`, `openai`, `cohere`, `kimi`, `perplexity`, `azure-devops`, `circleci`, `cloudflare`, `bill-com`, `iw-spine-network` |
| Curated but **not** served | **150**                                                                                                                                  |
| Served ∩ curated           | **41**                                                                                                                                   |

The ten served-only entries are not drift: they are model providers and infrastructure connectors that reach the
Gateway through a different catalogue than `catalog-curation.json` (the `ai-model` / `developer-tool` planes). The 150
curated-but-unserved are the long tail of business connectors that the Gateway does not project publicly.

**Conclusion for D2:** curation is the _breadth_ record (191), provisioning is the _estate_ record (94 MCP / 18 hosts /
185 capabilities), and the served set (51) is the _published_ projection. They answer three different questions and
should not be reconciled to one number — they should be **labelled** as three, which this document does. A single count
would be a lie in two of the three contexts.

## 3. The public surface today — and it is over-broad

`GET /api/v1/connectors/catalog` returns these keys per entry (measured):

```
authType, authorizationReady, capabilities, category, connectedAt, connectionMethod,
connectionScope, departments, flowType, id, industries, mcpTools, name, provisioning,
status, supportedCapabilities, supportedEntities, webhookSupport
```

Of those, four describe a **caller's connection rather than the catalogue**:

| Field                | Why it must not be public                                                                       |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `connectedAt`        | names when _someone_ connected; empty for anonymous callers today, populated by design tomorrow |
| `status`             | connection state (`available` today) — becomes per-tenant the moment anything writes it         |
| `connectionScope`    | `personal` / `published` — a tenancy hint                                                       |
| `authorizationReady` | readiness of a specific binding                                                                 |

Values are neutral for anonymous callers right now (`connectedAt: null` on all 51; `status: available` on all 51), so
this is **not** a live leak. It is a contract that will leak the first time the projection fills those fields.

## 4. Enforcement

`apps/platform/lib/catalog/public-surface.ts` encodes the contract:

- `PUBLIC_CATALOG_KEYS` — what a public entry may carry
- `FORBIDDEN_CATALOG_KEYS` — caller, tenant and secret-shaped fields
- `catalogViolations(payload)` — returns every forbidden key present
- `publicCatalogEntry(entry)` — projects one entry onto the allowlist

`catalogViolations` on today's live payload returns **four** violations (`authorizationReady`, `connectedAt`,
`connectionScope`, `status`). That is the finding, recorded by a test (`public-surface.test.ts`, 4 cases) rather than by
a comment.

## 5. Required Gateway change (not made here)

`services/gateway`'s catalogue projection must call the allowlist — emit only `PUBLIC_CATALOG_KEYS`, or drop the four
connection fields. Until then the endpoint is public _and_ over-broad, which is one field away from a tenant leak.

## 6. What this document does not prove

- No MCP/host/capability three-way diff is recorded here; only the connector comparison is measured.
- The 150 curated-but-unserved entries are not classified individually (`catalogue-only` vs `internal` vs `retired`).
- No authenticated read exists, so nothing here shows what a signed-in tenant sees.
