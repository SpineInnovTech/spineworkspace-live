# Developer operations

[Back to index](../README.md)

## Running apps

Each app runs as a managed workflow. Restart a workflow after code, package, or config changes.

| Workflow | Command it runs |
| --- | --- |
| `artifacts/spine-workspace: web` | builds `@spineworkspace/sdk`, then `next dev` for `@spineworkspace/web` (in `.migration-backup`) |
| `artifacts/spine-platform: web` | `next dev` for `@spineworkspace/platform` (in `.migration-backup`) |
| `artifacts/api-server: API Server` | `pnpm --filter @workspace/api-server run dev` |
| `artifacts/spine-mobile: expo` | `pnpm --filter @workspace/spine-mobile run dev` |
| `artifacts/mockup-sandbox: Component Preview Server` | `pnpm --filter @workspace/mockup-sandbox run dev` |
| `artifacts/spineworkspace-promo: web` (and `-vertical`, `-square`) | `pnpm --filter @workspace/spineworkspace-promo run dev` |
| `artifacts/spineworkspace-pitch-deck: web` | `pnpm --filter @workspace/spineworkspace-pitch-deck run dev` |

Workflows set `PORT` and `BASE_PATH`. Shell commands do not, so artifact `dev` and `build` scripts fail from a plain shell unless you pass them, for example:

```bash
PORT=22327 BASE_PATH=/pitch-deck/ pnpm --filter @workspace/spineworkspace-pitch-deck run build
```

The values are in each `artifacts/<slug>/.replit-artifact/artifact.toml` under `[services.env]`.

## Type checking and building (scaffold)

```bash
pnpm run typecheck        # typecheck:libs (tsc --build) + every artifact's typecheck
pnpm run typecheck:libs   # just the lib/ project references
pnpm run build            # typecheck, then every package's build
```

Some Spine Workspace type checks are currently broken; a separate task tracks the fix.

## Code generation

```bash
pnpm --filter @workspace/api-spec run codegen
```

Regenerates `lib/api-client-react` and `lib/api-zod` from `lib/api-spec/openapi.yaml`. See [Shared libraries](../architecture/shared-libs.md).

## Database

```bash
pnpm --filter @workspace/db run push         # apply schema to the dev database
pnpm --filter @workspace/db run push-force   # only after reviewing a data-loss warning
```

See [Data model](../architecture/data-model.md).

## Post-merge script

`scripts/post-merge.sh` runs automatically after a task agent's work is merged:

```bash
pnpm install --frozen-lockfile
pnpm --filter db push
```

If it fails, fix the environment on the main workspace (for example, a lockfile mismatch or a schema push that needs review).

## Imported monorepo commands

Run them from inside `.migration-backup` so the scaffold's lockfile is not touched:

```bash
cd .migration-backup
pnpm --filter @spineworkspace/web run typecheck
pnpm --filter @spineworkspace/platform run typecheck
```

## Validation scripts

- Pitch deck: `pnpm --filter @workspace/spineworkspace-pitch-deck run validate-slides`
- Videos: `artifacts/spineworkspace-promo/scripts/validate-recording.sh` (and the same script in the vertical and square folders)
- API Server tests: `artifacts/api-server/src/__tests__/mobileGateway.integration.test.ts`

See also [Publishing](publishing.md) and [Gotchas](gotchas.md).
