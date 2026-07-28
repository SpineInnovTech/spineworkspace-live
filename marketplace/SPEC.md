# IntegrateWise Connector Marketplace Specification

## Purpose

Publish the connectors already represented in the IntegrateWise codebase through one canonical, public marketplace surface without creating a second connector registry.

## Canonical surfaces

- Human discovery: `/marketplace`
- Machine discovery: `/api/marketplace/catalog`
- Stable manifest: `/marketplace/index.json`
- Legacy compatibility: `/marketplace/spine` redirects to `/marketplace`
- Connector implementation source: `packages/connectors/src/catalog.ts`
- Operational publication state: `spine_connector_registry`

## Publication states

- `available`: present in the Spine connector registry and may be activated.
- `preview`: represented in the code catalog but not yet published to the Spine registry.
- `connected`: available connector with an active workspace connection.
- `pending`: activation requested but not yet connected.

The UI must never label a code-only connector as production-ready.

## Marketplace behavior

1. Load the serializable connector catalog from `@integratewise/connectors/catalog`.
2. Merge it with the published Spine connector registry by normalized connector ID.
3. Add Spine-only connectors so the public catalog is complete.
4. Render search, kind, category, and availability filters.
5. Permit activation only for `available` connectors.
6. Preserve package activation for IW Spine Network and IW Continuity Bridge.
7. Continue rendering the code catalog when live Spine state is unavailable.

## Design system

Use the existing Paper and Forest tokens and existing Next.js/Tailwind conventions. The marketplace should be an operational catalog, not a generic card wall: clear search, restrained filters, explicit publication state, and visible trust/governance information.

## External distribution

The repository marketplace is the owned discovery surface. External publication is a separate release process:

- ChatGPT: submit the IW Continuity plugin/app package to the Plugin Directory with MCP connectivity, test instructions, privacy policy, terms, and country availability.
- MCP ecosystem: publish the remote MCP server metadata to the official MCP Registry after the server package or remote-server manifest is versioned and publisher authentication is available.

External directory submission is not performed by this UI change because it requires publisher authentication and platform review.
