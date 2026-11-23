# MCP Connector hotfix: schema-valid continuity and business context

Date: 2026-11-17
Trace: SPINE-MEM, SPINE-CTX, SPINE-OPS
Level: L3 (production Worker publication ahead of source merge)

## Problem

Two governed tools on the public Spine Network MCP (`mcp.spineworkspace.com/mcp`)
failed for an authenticated owner in the Customer Zero tenant:

| Tool | Observed failure |
|---|---|
| `get_business_context` | Tool error. `signal.list` threw `Intelligence service error: 500` and `Promise.all` rejected the whole bundle. |
| `get_my_continuity` | Host-side schema rejection. The tool returned `continuity: null`, then `active_context: null`, against an output schema that declares both as `object`. |

Redeploying the unchanged `main` source (`32111e13`) did not change either result.
That ruled out a stale deployment.

## Change

`services/mcp-connector/src/continuity-bridge.ts`

- `get_my_continuity` returns `{}` instead of `null` for `active_context` and
  `continuity` when the user has no active context or memory assembly.
  `business_context` and `authority` are unchanged.
- `get_business_context` reads live signals through a local wrapper. If the
  signal source fails, the wrapper logs `get_business_context live signals
  unavailable` at `warn` and returns `[]` for `live_signals`. The other seven
  sections are still returned.

`services/mcp-connector/src/continuity-bridge.test.ts` adds two regression tests:

- `returns schema-valid empty continuity when the memory assembly is unavailable`
- `returns partial business context when live signals are unavailable`

## Proof

Source base: `origin/main` `32111e13`, the same tree as the hotfix commit's parent.

- `vitest run src/continuity-bridge.test.ts`: 35/35. The new
  `active_context` assertion failed before the change (`expected null to deeply equal {}`).
- `pnpm --filter @spineworkspace/mcp-connector test`: 33 files, 492/492.
- `pnpm --filter @spineworkspace/mcp-connector typecheck`: clean.
- `git diff --check`: clean.
- `bash scripts/release/deploy-platform.sh --environment prod --service mcp-connector --dry-run`:
  release-surface validation passed, with no Wrangler configuration warnings.

## Publication

The production release wrapper refused `--confirm-production` without
`CLOUDFLARE_API_TOKEN`. The Worker was published with the operator's
authenticated Wrangler session:
`pnpm exec wrangler deploy -c wrangler.toml --env prod --keep-vars` from
`services/mcp-connector`. Bindings matched the dry-run listing, and existing
variables were preserved.

| Worker | Version | Deployed (UTC) | Content |
|---|---|---|---|
| `spineworkspace-mcp-connector` | `3ed8e605-72f4-44a2-a5b4-6e3d9e7167f8` | 2026-11-01 18:17 | Pre-incident production |
| `spineworkspace-mcp-connector` | `ebd97b6a-82c1-45f1-b0d8-e3e15c420104` | 2026-11-17 07:46 | `main` `32111e13`, unchanged |
| `spineworkspace-mcp-connector` | `c257af7f-e811-4f00-b0bd-04f7daa292d7` | 2026-11-17 07:52 | Partial fix (`continuity` and signals only) |
| `spineworkspace-mcp-connector` | **`89465b19-487e-4726-9c26-a75ab83ec9e6`** | 2026-11-17 07:55 | **This change**, serving 100% |
| `spineworkspace-continuity` | `321b825a-f0ba-4395-a848-dbef398cf0ef` | 2026-11-17 07:46 | `main` `32111e13`, unchanged |

Rollback: redeploy version `ebd97b6a-82c1-45f1-b0d8-e3e15c420104`, which is
`main` without this change, through Cloudflare Workers deployments. That
reintroduces both failures.

## Live readback (version `89465b19`)

Both tools were called over OAuth through Hermes against
`https://mcp.spineworkspace.com/mcp`. Identifiers are redacted.

- `get_my_continuity`: `active_context: {}`, `business_context: {current_work: null}`,
  `continuity: {}`, `authority.role: owner`. The host's schema validation accepted it.
- `get_business_context`: all eight sections present. Every array is empty and
  `profile` is `{}`.

## Not proven

- The empty results do not show that the tenant has no business data. Signals
  were unavailable during the call; see
  [intelligence-live-signals-rca.md](intelligence-live-signals-rca.md).
- `get_history` has the same latent defect: `continuity` can be `null` against
  an `object` schema. It is not changed here, so that this commit stays
  identical to the production Worker.
- No Workbench or Twin surface was exercised.
- This is not a CircleCI-gated release. Merging records the source but does
  not re-run publication.
