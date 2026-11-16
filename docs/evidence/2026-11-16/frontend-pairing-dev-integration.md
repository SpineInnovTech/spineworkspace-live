# Frontend pairing — dev integration, ADR consolidation and local gate

Date: 2026-11-16 · PR #828 (`claude/festive-gates-qr4fjb`) · Trace: SPINE-ECO → SPINE-GOV →
SPINE-AUTH

Founder direction on PR #828: approve the direction; require ADR reconciliation, passing checks and
`dev` integration before merge; investigate failing checks instead of trusting "mergeable"; keep
the generated configuration safe; promote to `main` only through the normal approval gates.
CircleCI and GitHub Actions are waiting on credits, so nothing here depends on them.

## What changed

| Commit     | Change                                                                                                                                                                                                           |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fe4e0d3e` | Merged `dev` (`17dc307b`) into the branch, which was cut from the `0371405e` release base. `docs/CHANGELOG.md` was the only conflict; both entries are kept, newest first. `package.json` merged cleanly.        |
| `9df23b81` | Contract 1.1.0. The manifest schema accepts the lock exactly as `--print-lock` prints it, and a server-verified tenant preference is forwarded as `x-tenant-id` on bearer calls only. Both were review findings. |
| `de757d73` | ADR-2026-11-15-02 is superseded by ADR-2026-11-16-01, with cross-references both ways; the earlier text is kept. `docs/operations/deployment-ownership.md` links the accepted record.                            |
| `dd6bc3e6` | ADR-2026-11-16-01 decision 9 (portable, customer-customizable Workbenches) and the proposed ADR-2026-11-16-02 (Workbench delivery through one Spine Deployment Bridge). Founder direction.                       |

## Review findings on PR #828

| Finding                                                                            | Source                   | Belongs to | Disposition                                                                   |
| ---------------------------------------------------------------------------------- | ------------------------ | ---------- | ----------------------------------------------------------------------------- |
| The documented lock (`profileVersion`, `source`) fails the manifest schema         | Codex (P2), Vercel Agent | The PR     | Fixed in `9df23b81`; the validator and the reference checks now fail on drift |
| A verified organization choice is not forwarded, so multi-membership users get 403 | Codex (P2)               | The PR     | Fixed in `9df23b81`; the Gateway still rechecks membership                    |

The earlier Ajv validation in the 2026-11-16 foundation evidence used a hand-reduced lock, which is
why it did not catch the first finding.

## Checks reported on PR #828 at `9f15c963`

| Check                                    | Result                                                                       | Belongs to                                                |
| ---------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------- |
| Vercel deployment `spineworkspace-live`  | Failed: "There is no GitHub account connected to this Vercel account"        | The Vercel account's Git connection, not the PR's content |
| CircleCI `gate`, GitHub Actions          | Not run: credits unavailable                                                 | Environment                                               |
| Check-run, status and deployment details | Unreadable here: the available GitHub token gets HTTP 403 on those endpoints | Environment                                               |

## Local hard gate (instead of CircleCI and GitHub Actions)

The twelve hard gates of `scripts/vercel-ci/gates.json`, checked against `.circleci/config.yml` by
the repository's own `validateGates`, ran on this branch at `de757d73`. The later commits change
documents only. The driver mirrors `scripts/vercel-ci/release-gate.mjs`: same commands, same
credential stripping, and the pinned PostgreSQL digest, pulled from `mirror.gcr.io` because Docker
Hub refused an anonymous pull. Unlike the release gate it runs every gate instead of stopping at the
first failure, so each failure could be attributed.

| #   | Hard gate                                           | First run                                                                                               | Corrected run                                            | Result |
| --- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------ |
| 1   | Enforce manual deployment policy & release planning | Pass (40 s)                                                                                             | Not repeated                                             | Pass   |
| 2   | Product surface ownership and shared design system  | Pass (11 s)                                                                                             | Not repeated                                             | Pass   |
| 3   | Proof echo effect contract                          | Pass (3 s)                                                                                              | Not repeated                                             | Pass   |
| 4   | All-domain marketing entry                          | Pass (14 s)                                                                                             | Not repeated                                             | Pass   |
| 5   | Configuration Fabric bootstrap F0/F2                | Pass (22 s)                                                                                             | Not repeated                                             | Pass   |
| 6   | Build all packages                                  | Fail (76 s): `next/font` in `apps/connector` could not fetch Google Fonts through the sandbox TLS proxy | Pass (682 s): 51 of 51 turbo tasks, none cached          | Pass   |
| 7   | Architecture boundaries                             | Pass (10 s)                                                                                             | Not repeated                                             | Pass   |
| 8   | Governed execution chain                            | Pass (3 s)                                                                                              | Not repeated                                             | Pass   |
| 9   | Signals authority and delivery                      | Pass (7 s)                                                                                              | Not repeated                                             | Pass   |
| 10  | Runtime identity and continuity                     | Fail (288 s): every suite passed; the storage step could not reach PostgreSQL on `127.0.0.1:5432`       | Storage step: 80 of 80 tests in the five required suites | Pass   |
| 11  | Web authority and verified outcomes                 | Fail (78 s): 7 of 1,427 tests in `apps/web/proxy*.test.ts` expected `/login` and received `/onboarding` | Pass (252 s)                                             | Pass   |
| 12  | Evidence integrity                                  | Pass (8 s)                                                                                              | Re-run after this evidence was added                     | Pass   |

Every first-run failure came from this sandbox, not from the PR or from `dev`'s code:

- **Gate 6.** turbo runs tasks in strict environment mode, which dropped the sandbox's
  `NODE_EXTRA_CA_CERTS` and `SSL_CERT_FILE`, so Node could not trust the TLS-intercepting proxy.
  The corrected run set `TURBO_ENV_MODE=loose` (the gate command is unchanged) and removed the
  sandbox's `FIGMA*` and `PAYLOAD_*` variables. CircleCI has no intercepting proxy.
- **Gate 10.** Docker here is rootless and containerised; `--publish` exposes nothing on the host,
  so `scripts/verification/check-storage.mjs` timed out connecting. The corrected run executed that
  step in a Debian container sharing the PostgreSQL container's network namespace, with this
  checkout, Node 22.23.4 and pnpm 10.4.1 mounted.
- **Gate 11.** The sandbox exports `NODE_ENV=development`. vitest keeps an existing value, so
  `apps/web/proxy.ts` treated identity as unconfigured. CircleCI sets none. The corrected runs unset
  it. No commit since `0371405e` touches `apps/web/proxy.ts` or its tests.

The branch changes no file under `apps/`, `packages/`, `services/` or `tools/` relative to `dev`;
it changes contracts, documents, one validator script and two `package.json` scripts.

## Contract checks

| Check                                                                 | Result                                                                                                                   |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `pnpm run check:frontend-pairing`                                     | Clean: 1.1.0, 27 referenced operations, sha256 `8df151f73f69…`                                                           |
| `pnpm run check:frontend-pairing -- --live`                           | Clean: production serves 57 operations, `spineworkspace-platform-contract.v2`                                            |
| `pnpm run check:frontend-pairing:reference`                           | 21 of 21 fixture checks pass, 7 of them new                                                                              |
| `pnpm run check:frontend-pairing:reference -- --live`                 | 5 of 5 unauthenticated production checks pass                                                                            |
| `tsc --noEmit --strict` (ESM) on `pairing.ts` and `pairing.checks.ts` | 0 errors                                                                                                                 |
| Mutations                                                             | 5 of 5 caught: schema lock reverted, header dropped, header sent on discovery, public step listed, 1.0.0 schema restored |

## Generated configuration

- Before checkout, the `dev` working tree held two regenerated files from an earlier local build:
  `apps/platform/lib/generated/effective-config.json` and
  `services/gateway/src/generated/effective-config-embedded.ts`. They are kept in a local stash, not
  committed, and are restored onto `dev` after this batch.
- `fabric:check` (a hard gate) regenerates both files on every run. The compiler writes an absolute
  `registryPath`: the committed value on `dev` is `/vercel/share/v0-project/...`, from a v0 sandbox,
  and a local run writes `/tmp/spineworkspace-live/...`. Regenerated copies are therefore
  machine-specific and are not committed. The gate's own copies were discarded after each run.
- Regenerating on `dev` also adds `Service/marketplace-installation`, so the committed effective
  configuration on `dev` trails its manifests. Not changed here; it needs a regeneration on a
  release runner and a repository-relative `registryPath` in the compiler.

## Capability status after this batch

| Capability                         | Status                                                                                    |
| ---------------------------------- | ----------------------------------------------------------------------------------------- |
| Pairing contract                   | Integrated on this branch at 1.1.0; on `dev` once merged                                  |
| Customization principle            | Integrated on this branch: ADR-2026-11-16-01 decision 9                                   |
| Developer Studio                   | Pending: proposed in ADR-2026-11-15-06 and -07, not yet in this repository                |
| Deployment Bridge                  | Pending: proposed in ADR-2026-11-16-02                                                    |
| Architecture decision              | Reconciled: ADR-2026-11-16-01 accepted, ADR-2026-11-15-02 superseded                      |
| Contract validator                 | Proven locally: offline, against production, and by mutation                              |
| Gateway Beacon runtime             | Pending: three Gateway operations proposed, none served                                   |
| Figma → GitHub → Replit deployment | Pending: not implemented                                                                  |
| Lovable and v0 adapters            | Pending: not implemented                                                                  |
| End-to-end pairing                 | Blocked: no paired run with a real One Auth session; external hosts lack an identity path |

## Lovable draft

The unpublished Lovable draft (`drft_01m7hfzw7nfpq9j1xt3hw077ve`) pins profile 1.0.0
(`b840b83d…3992`) and copies the 1.0.0 module. Against 1.1.0 it fails the lock check and does not
forward a tenant preference. Under 1.0.0 its manifests also failed the schema, because its lock
matched `--print-lock`. It must re-sync its lock and module before any proof run. Nothing was
changed in Lovable from here.

## Next-agent handoff

1. Founder priority after the contract is on `dev`: one working flow,
   `Figma Workbench → Replit preview → Beacon → One Auth → One Access → Platform ACK → Authorized Workbench`.
2. Decide the identity path first. A Replit preview host is outside the `spineworkspace.com`
   session cookie, so the proof needs workbench-audience OAuth with PKCE (proposed), a configured
   identity handoff (implemented, unconfigured) or a restricted host under `spineworkspace.com`
   (DNS approval).
3. Do not depend on CircleCI or GitHub Actions while credits are unavailable. Run the hard gates
   locally from `scripts/vercel-ci/gates.json` and record the results as evidence.
4. Promotion to `main` stays behind the normal approval gates (PR #827).
5. Decision 9 cites Developer Studio ADR-2026-11-15-06 and -07 from the 2026-11-15 canonical update
   pack, which lives in the Figma Make workspace and has not landed here. Landing that pack, and
   reconciling it with the three customization levels, is open.
6. The founder raised payment services on 2026-11-16; scope and provider are not decided.
   `services/billing` already verifies Stripe and Razorpay webhooks and is bundled into the Gateway
   Worker; subscriptions are external source records, not Spine-owned truth.
