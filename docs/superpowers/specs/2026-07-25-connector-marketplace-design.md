# Connector Marketplace Design

## Decision

Upgrade the existing Spine marketplace rather than creating another application. `/marketplace` becomes the canonical public route; the existing `/marketplace/spine` path remains as a redirect.

## Considered approaches

1. **Database-only marketplace** — simple, but the current page disappears when Spine configuration is unavailable and it ignores connectors already present in the monorepo.
2. **Static duplicated marketplace JSON** — deploys reliably, but creates a second source of truth and will drift from connector implementations.
3. **Code catalog merged with Spine publication state** — selected. The package catalog supplies code-backed discovery, while the Spine registry determines what is actually published and connectable.

## Architecture

`catalog.server.ts` reads the serializable connector package catalog. A pure catalog builder normalizes connector IDs and merges package metadata with `spine_connector_registry`. Code-only entries are marked `preview`; registry entries are marked `available`. Spine-only entries are retained.

The server page loads apps, registry entries, connection state, and install state. Failures degrade to the code catalog and static package metadata instead of an empty page. The client component owns search/filter state and activation interactions.

## UI

- Clear marketplace title and continuity positioning.
- Package activation section for IW-Spine-Network Plugin and
  IW-Spine-Network MCP.
- Search input and filters for connector kind, category, and availability.
- Result count and status summary.
- Connector cards with category, authentication, departments, publication state, and connection state.
- `Connect` is available only for published connectors; code-only connectors are labeled `Preview`.

## Data flow

1. Package catalog -> serializable connector metadata.
2. Spine registry -> publication status and activation identifier.
3. Workspace connections -> connected/pending status.
4. Merge -> public marketplace model.
5. Client filtering -> visible connector list.
6. Activation -> existing `/api/marketplace/activate` route.

## Error handling

- Spine load errors do not hide the catalog.
- Activation failures remain inline and do not clear filter state.
- Empty filter results show a reset action.
- Duplicate package/registry IDs are normalized and deduplicated.

## Verification

- Unit tests cover normalization, merging, publication states, deduplication, and filtering.
- Run web unit tests, typecheck, lint, and Next.js build.
- Verify `/marketplace`, `/marketplace/spine`, and `/api/marketplace/catalog` in the deployment preview.
