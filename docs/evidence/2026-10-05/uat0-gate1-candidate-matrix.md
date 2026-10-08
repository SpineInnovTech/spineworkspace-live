# UAT-0 Gate 1 candidate matrix (2026-10-05 IST)

**Status:** BLOCKED_PENDING_FIX — no SHA pinned.

| SHA | Role | CI | Deploy evidence | pin_ok |
|-----|------|----|-----------------|--------|
| `c9aba1c02e5baefd3e02fc0c316b852aac30cdda` | main tip | gate=failure, release-validate=failure | CircleCI deploys failed for this SHA | no |
| `39ee22b39430233cd55c9d47a64f7bddda8da397` | freeze | no circleci statuses; 270 behind tip | historical freeze only | no |
| `122bd8bdcf83f57e72e762fe570d4b02f109b85b` | trace | no circleci statuses; 243 behind | none for re-proof | no |
| `6db643b9592d7db9aa563f0200fab932f9bbb06d` | audit | no circleci statuses; 241 behind | audit artifacts only | no |

## Local `pnpm run release:check -- --environment test --service core` on tip

- FAIL mcp-connector prod name: `mcp-connector-prod` vs expected `spineworkspace-mcp-connector`
- FAIL intelligence shared bindings: `spineworkspace-govern`, `spineworkspace-hermes`
- FAIL gateway shared binding (coordinator): `spineworkspace-context-fetch`
- CI risk: script uses `rg`; may be missing on cimg/node

## Next (Gate2 blocked until)

Land minimal release:check fixes → green `release-validate`/`gate` on a main SHA → re-run Gate1 to PIN that SHA. Do not deploy (Gate2) and do not rewrite `P0-6-PREFLIGHT-FREEZE.yaml`.

Freeze YAML not modified.
