# ADR-2026-10-23-01: One authenticated browser frontend

Status: accepted for implementation by the user's approved product IA plan, 2026-10-23.
Trace: SPINE-UI · SPINE-AUTH · SPINE-PROJ. Parent: Spine InnovTech Private Limited. Product: SpineWorkspace.

## Decision

`apps/web` owns authenticated human-facing product routes. Its protected `(workspace)` route group contains Home, Recents, Personal, Communications, My Work, My Twin, Platform, Admin and Profile. `PRODUCT_AREAS` and `BUSINESS_DOMAINS` in `packages/workbench-config/src/product-routes.ts` are their browser routing contracts.

This supersedes the seven-group shell and separate-console **browser ownership** described in older UI doctrine. Existing projection, membership, capability, governance, identity and protocol authorities remain in force. Older shell/menu contracts remain compatibility inputs; they never grant access.

- Business work URLs use `/work/domains/<domain>/<view>`. Thirteen workbook domains are supported; Customer Success uses the URL slug `customer-success` and business ID `customer_success`.
- Specialist projections remain lenses within their business domain. URL choices are requests; Gateway authorization remains authoritative. Product native view activation is not inferred from the workbook or the Engineering fallback.
- Personal continuity is outside the thirteen business domains. Domain selection and execution-list navigation belong inside My Work; authorized scope is published by the projection runtime.
- Page-specific UI belongs in its owning route's private folders. Reusable components remain shared; domain view implementations live in `components/domain-views`, with explicit export bindings and deprecated import shims in `components/l1`.
- The former auth, activation, connector, One Access console and platform console browser pages are temporary redirect adapters. Platform and One Access API/protocol routes retain their owners. The mock One Access token issuer returns 410 and issues no credential.
- Public marketing/docs and native desktop/mobile hosts remain independent. MCP remains a protocol service; its browser management destination is `/platform/mcp`.

## Compatibility and access

`canonicalProductPath` validates same-origin product paths, normalizes legacy aliases and preserves safe context. `/workspace/*` compatibility uses internal rewrites because browsers may have cached the former permanent redirects from clean URLs. `/workspace` opens My Work to bridge the cached `/work` → `/workspace` mapping; `/workspace/home` opens Home. Other legacy redirect rules are temporary.

Compatibility hosts consume the compiled `WEB_APP_URL` (or existing web-origin environment aliases). They do not move issuers, token endpoints, discovery metadata, callbacks or MCP to a UI host. No host deployment cutover is performed by this change.

Tenant owner/admin membership gates `/admin` and tenant access administration. It does **not** authorize cross-tenant estate operations. The console and its allowlisted same-origin server adapter require a Gateway-verified actor with `authorization_scope: "platform"` and `platform:estate:read`; decisions additionally require `platform:estate:decide`. Current Gateway responses do not issue those fields, so estate access remains denied. This change creates no permission grants and no platform-operator issuer.

## Unavailable integrations

A routed feature without an existing verified integration displays an unavailable state. Fixture-only screen sources are preserved as `.tsx.reference` files under route-owned `_reference` folders and never imported by production renderers. Their source presence is not evidence that the backend exists. The feature inventory records current integrations separately from unavailable surfaces.

Deployment cutover, new backend capabilities, operator-grant issuance, eight-mode feature implementation and spreadsheet-importer regeneration are separate work. Existing supported Work surfaces continue through the authorized projection runtime.
