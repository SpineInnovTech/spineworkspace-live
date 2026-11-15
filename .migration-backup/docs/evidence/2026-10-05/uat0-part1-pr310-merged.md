# UAT-0 test-lane remediation part 1 — merged

**Date:** 2026-10-05  
**PR:** https://github.com/SpineInnovLabs/spineworkspace-live/pull/310  
**Merge commit on main:** `da935564ccfa35e79f58f97021d2c327eb2a3179`  
**Prior tip:** `c9aba1c02e5baefd3e02fc0c316b852aac30cdda`

## Record

Test-lane remediation part 1 landed: four core services green (mcp-connector, intelligence, hermes, pipeline); Gateway intentionally remains blocked pending real context-fetch test isolation.

## UAT gates

| Gate | Status |
| --- | --- |
| Gate 1 pin | **UNPINNED** — do not pin `da935564c` or `d9e32123` |
| Gate 2 deploy | **BLOCKED** — Gateway/context-fetch test isolation |

## Next

Dedicated PR `fix/context-fetch-test-isolation` (part 2). Only after that merges and full test-lane `release:check` is green may Gate 1 select the resulting main SHA.
