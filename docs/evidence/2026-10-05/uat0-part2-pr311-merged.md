# UAT-0 test-lane remediation part 2 — merged (config only)

**Date:** 2026-10-05  
**PR:** https://github.com/SpineInnovLabs/spineworkspace-live/pull/311  
**Merge commit on main:** `f3ae8f16cc9ae8a2d2ed1be8cb308fd5e4da2bd0`  
**Prior tip (part 1):** `da935564ccfa35e79f58f97021d2c327eb2a3179`

## Record

Part 2 landed: context-fetch **test topology declared** in wrangler + gateway `env.test` retarget. This is configuration closure only.

## UAT gates (post-merge)

| Gate | Status |
| --- | --- |
| Gate 1 pin | **UNPINNED** — do not pin `f3ae8f16c` yet |
| Gate 2 | **BLOCKED / provisioning** — live test lane must exist + isolation proof |

## Tracked isolation debt

`CONTEXT_FETCH_ASSERTION_SECRET` is still shared test/prod in wrangler. Prefer test-scoped secret or audience/environment-bound assertions before UAT-0. Do **not** hold this config merge for that; **do** hold Gate 2 / UAT-0 until live trust boundary is proven.

## Next provision sequence

1. Deploy `context-fetch-test`
2. Confirm `spineworkspace-spine-test` exists as intended test target
3. Apply D1 migrations to test DB
4. Bind assertion secret on `context-fetch-test` (prefer test-scoped)
5. Redeploy `gateway-test` with `CONTEXT_FETCH → context-fetch-test`
6. Refresh worker inventory
7. Full test-lane `release:check`
8. Live signed context-fetch +/− tests
9. Only then select resulting main SHA as UAT candidate
