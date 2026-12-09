# Shared libraries: api-spec, api-client-react, api-zod, db

[Back to index](../README.md)

These four packages live in `lib/` of the Replit scaffold and support the API Server and mobile app. They are separate from the ~70 packages in `.migration-backup/packages` that the Next.js apps use.

| Package | Folder | Role |
| --- | --- | --- |
| `@workspace/api-spec` | `lib/api-spec` | Source of truth for the API contract: `lib/api-spec/openapi.yaml`. Holds the Orval config `lib/api-spec/orval.config.ts`. |
| `@workspace/api-client-react` | `lib/api-client-react` | Generated React Query hooks. Base URL `/api`, using a custom fetch wrapper. |
| `@workspace/api-zod` | `lib/api-zod` | Generated Zod schemas. The API Server parses every response with them (for example `GetMobileConnectionsResponse.parse(...)`). |
| `@workspace/db` | `lib/db` | Drizzle ORM client and schema. See [Data model](data-model.md). |

## Contract-first workflow

1. Edit `lib/api-spec/openapi.yaml`.
2. Run codegen: `pnpm --filter @workspace/api-spec run codegen`. This runs Orval and then `pnpm -w run typecheck:libs`.
3. Use the new schemas in `artifacts/api-server/src/routes` and the new hooks or types in clients.
4. Run `pnpm run typecheck`.

Never edit generated files by hand; regenerate them.

## Imported product packages (for orientation)

Key packages in `.migration-backup/packages` used by the Next.js apps: `sdk` (published platform surface for product apps), `contracts`, `design-system`, `spine-schema` (canonical schema, KPIs, fields), `projection-engine`, `workbench-config`, `workbenches`, `omni-router`, and `model-gateway`.
