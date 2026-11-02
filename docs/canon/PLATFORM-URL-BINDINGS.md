# Platform URL bindings (gateway, workers, MCP, web, auth)

**Status:** BINDING (extends public marketing SSOT)  
**SSOT files:** `config/platform-bindings.yaml`, `config/public-sites.yaml`  
**Loader:** `packages/config/src/platform-config.ts` → `bindings` on `effective`  
**Compiler:** `packages/config-fabric` (`compileEffectiveConfig`) inherits merged `deploymentVars`

## Model (same as marketing)

1. **`environment_picker`** — maps `SPINE_ENV` → deployment overlay, human label, and `public_sites_env`.
2. **`flags`** — booleans from defaults + env vars (`SPINE_LOCAL_DEV`, `CANONICAL_REDIRECTS_ENABLED`, …).
3. **`url_literals`** — fixed URLs (e.g. localhost ports).
4. **`url_rules`** — ordered if/then/else; `then_ref` / `else_ref` point into the merged config (`services.gateway.url`, …).
5. **`deployment_env_map`** — maps rule names to `GATEWAY_URL`, `WEB_APP_URL`, `PLATFORM_ORIGIN`, `MCP_GATEWAY_URL`, `AGENT_GATEWAY_URL`, etc.

## Precedence

```text
config/base.yaml
  → config/environments/<SPINE_ENV>.yaml
  → config/deployments/<deployment>.yaml
  → materialize host templates
  → merge config/services/gateway.yaml (auth routes)
  → config/platform-bindings.yaml (url_rules)
  → config/public-sites.yaml (marketing cross-links)
```

Runtime secrets and tenant overlays are **not** in this file — `secretRef` only.

## Usage

```typescript
import { resolvePlatformConfiguration, toDeploymentEnvVars } from "@spineworkspace/config/platform-config";

const resolved = resolvePlatformConfiguration({ spineEnv: "test", deployment: "cloudflare-test" });
const urls = (resolved.effective.bindings as { resolved: Record<string, string> }).resolved;
const envVars = toDeploymentEnvVars(resolved);
```

UI environment pickers should read `bindings.environmentPicker` from compiled EffectiveConfig (or call `resolvePlatformConfiguration` in dev tools only). Platform console: `apps/platform/lib/server/platform-url-bindings.ts` + `PlatformEnvironmentPicker` on `/environment`.

**CI gates:** `pnpm run check:governed-url-literals` (Edge marketing surfaces), `pnpm run check:wrangler-platform-urls` (gateway custom domains vs bindings for test/prod). Both run inside `pnpm run fabric:check`.

## Edge / Next.js marketing

`apps/marketing/proxy.ts` (Node.js; Vercel services reject Edge middleware) must **not** import YAML loaders. It consumes `lib/runtime-url-bindings.ts` (`AUTH_ORIGIN`, `WEB_APP_URL`, …) populated at build/deploy from `toDeploymentEnvVars()`. YAML SSOT tests run in Node vitest only (`edge-import-boundary.test.ts` guards the graph).

Unknown keys in `url_rules` `if:` conditions **fail compile** (typo-safe); declare every flag under `flags:`.

## Strict runtime bindings (production)

Marketing and platform read URLs through `@spineworkspace/config/runtime-url-binding` (`compiledUrlBinding` with **static** `process.env.<KEY>` reads only — no dynamic `process.env[name]` in client graphs).

| Mode | `SPINE_URL_BINDINGS_STRICT` | Behavior |
| --- | --- | --- |
| Local / vitest | unset | Bootstrap fallbacks (e.g. `https://gateway.spineworkspace.com`) when env vars missing |
| Production deploy | `1` | Missing compiled keys **throw at module init** — no silent alternate authority |

Set strict mode only when `toDeploymentEnvVars()` output is injected at build/deploy. P2 deploy wiring: see `docs/evidence/2026-10-07/platform-url-bindings-p2-plan.md`.

## Related

- [`docs/marketing/HOST-MAP.md`](../marketing/HOST-MAP.md) — public marketing hosts  
- [`CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`](CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md) — boot order
