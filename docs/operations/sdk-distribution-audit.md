# SDK and contract distribution — audit and publish plan (Goal 6)

**Measured** across all 67 `@spineworkspace/*` packages: **62 are `private: true`**, **23 have a built `dist`**, and **zero are on the public
registry**. Every one of the eight interface packages returns **404** from `registry.npmjs.org`.

This is the dependency blocking Goals 11 and 13: an external Workbench or a Figma-built consumer cannot install the Platform, so it either
copies platform packages into its own repo — the coupling the architecture forbids — or it cannot build at all.

## The four conditions for "consumable from another repo"

A package is consumable only when **all four** hold. Counted, not asserted:

| Package | Not private | `main` → built `dist` | `files` | On registry | Consumable |
| --- | --- | --- | --- | --- | --- |
| `@spineworkspace/sdk` | yes | yes (`./dist/index.cjs`) | yes | **404** | ✗ |
| `@spineworkspace/contracts` | yes | yes (`dist/index.js`) | yes | **404** | ✗ |
| `@spineworkspace/gateway-sdk` | yes | yes (`./dist/index.cjs`) | yes | **404** | ✗ |
| `@spineworkspace/connector-contracts` | yes | **no — `./src/index.ts`** | yes | 404 | ✗ |
| `@spineworkspace/projection-contracts` | yes | **no — no `main` at all** | yes | 404 | ✗ |
| `@spineworkspace/session` | **no — private** | no (`./src/index.ts`) | no | 404 | ✗ |
| `@spineworkspace/workbench-config` | **no** | no (`./src/index.ts`) | no | 404 | ✗ |
| `@spineworkspace/workbench-platform-adapter` | **no** | no (`./src/index.ts`) | no | 404 | ✗ |

**0 of 8 are consumable.** Three are one publish away; two need a packaging fix first; three are private by policy and need a decision.

## Two packaging defects, fixable now

1. **`connector-contracts`** is public but its `main` points at **TypeScript source**. A consumer's install succeeds and its build fails at
   `TS2307` — the same trap that made eleven internal builds fail earlier today. It has a `dist`; the entry is simply wrong.
2. **`projection-contracts`** has **no `main`** field at all. Node resolves nothing; an external import cannot resolve the package even
   after publishing.

Both are declaration defects, not architecture, and both are cheaper to fix before a publish than after.

## Publish order (dependents last)

```
contracts → connector-contracts → projection-contracts → gateway-sdk → sdk
→ session → workbench-config → workbench-platform-adapter
```

`session`, `workbench-config` and `workbench-platform-adapter` are private because they were designed for workspace links. An external
Workbench needs all three; publishing them is a **founder decision** about distribution (public npm, private registry, or vendored
tarballs), not something to decide by flipping `private: false`.

## Blockers, in order

| # | Blocker | Owner |
| --- | --- | --- |
| 1 | **No npm credential** with publish rights to `@spineworkspace` | founder — check the vault for an npm token by name before promising a publish |
| 2 | **Scope ownership** — `@spineworkspace` on the public registry is unclaimed; GitHub Packages requires the scope to equal the org (`spineworkspace` ≠ `SpineInnovTech`) | founder |
| 3 | **Registry choice** for the three private runtime packages | founder |
| 4 | Two packaging defects (`main` fields) | me — no credential needed |

## What I can do without any credential

Fix the two `main` declarations, make `session`/`workbench-config`/`workbench-platform-adapter` build to `dist` with `files` and a
`publishConfig`, and add a `scripts/release/package-readiness.mjs` gate that fails when a package claims to be publishable but does not meet
all four conditions — so this matrix is enforced rather than re-measured by hand each time.

**Not claimed:** publishing is not installability, and installability is not execution. Even after a publish, "an external app can consume
the Platform" stays unproven until a clean repository outside the monorepo installs it and completes an authenticated call.
