# Screen verification plan

**Decision (2026-12-03): no One Auth wiring until every screen is built and verified — but the console must still be
reachable while building.** Real identity (One Auth, sessions, handoffs, cookies) stays out of scope. Instead there is a
build-time viewer behind a flag, `lib/server/dev-viewer.ts`, enabled only by `SPINE_DEV_VIEWER=1` outside production.
It mints a synthetic `admin` platform owner flagged `synthetic: true`, and it **throws** if the flag is ever set in a
production process.

**No default credentials exist in this repository, and none will be added.** A committed `admin@domain.com / admin@123`
pair is a backdoor: it survives into a deployed build and one leak grants platform admin. The flag gives the same
convenience with none of that exposure — there is nothing to leak.

```bash
SPINE_DEV_VIEWER=1 pnpm --filter @spineworkspace/platform dev
```

Screens still build session-free (no `getViewer()` in a new page); the flag is consulted inside `getViewer()` so existing
gated screens unblock without being edited.

## Why this order

Two of the console's 154 routes are wired. Auth work before screens are finished would mean re-testing identity against
a moving surface, and it hides screen defects behind a login wall — a screen that fails to render looks identical to a
screen you are not allowed to see. Verify structure first, then put identity in front of verified structure.

## What "verified" means here

A screen counts as verified only when all five hold:

1. **Renders** — `GET <route>` returns 200 and the page contains its `snake_case` panel keys.
2. **Reads real data** — at least one figure on the page traces to a committed inventory or a Gateway client, named in
   the read model's docblock.
3. **States its gaps** — anything unmeasured renders an em dash with the contract that would fill it; no zero, no
   fabricated delta, no "healthy".
4. **Invariants tested** — the read model has a unit test proving composition sums and that a claim cannot exceed its
   source (e.g. `connected` can never be reported while the catalog says `not_connected`).
5. **Compiles** — `tsc --noEmit` clean and `next build` succeeds with the route in the table.

Screenshots are **not** part of the criteria: the container's Chromium binary is gone. Structure is proven by fetching
the rendered HTML; this is stated plainly rather than implied.

## Harness

```bash
node scripts/verify/screens.mjs http://127.0.0.1:3016
```

Prints one line per screen (`PASS/FAIL`, status, bytes, missing markers) and exits non-zero on any failure. Add an entry
to `SCREENS` in `scripts/verify/screens.mjs` when a screen is wired — the list is the verification backlog, in order.

## Registry

`gate` is the authorization each screen will need in the auth phase; **not implemented yet, by decision**.

| #    | Route                                 | Screen                                             | Read model                                                                 | Gate (deferred)          | Status      |
| ---- | ------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------ | ----------- |
| 1    | `/control-plane`                      | Control plane overview                             | `lib/control-plane/estate.ts` (service inventory + provisioned catalog)    | `admin \| operator`      | verified    |
| 2    | `/integrate/inventory`                | Integration inventory                              | `lib/integrations/estate.ts` (catalog-curation + host registry + adapters) | any authenticated member | verified    |
| 3    | `/integrate`                          | Integration Manager                                | existing Gateway client                                                    | any authenticated member | not started |
| 4    | `/configuration`                      | Configuration Manager (`PLT-CFG-001`)              | none — needs config lifecycle contract                                     | `admin`                  | not started |
| 5    | `/capabilities`                       | Capability Fabric & MCP Pool (`PLT-CAP-001`)       | provisioned catalog                                                        | `admin`                  | not started |
| 6    | `/hosts`                              | Connected AI Hosts (`PLT-HST-001`)                 | `lib/host-projections.ts`                                                  | `admin`                  | not started |
| 7    | `/admin/organizations`                | Organization & Workspaces (`PLT-ORG-001`)          | none — needs admin read                                                    | `admin`                  | not started |
| 8    | `/activation`                         | Activation Manager (`PLT-ACT-001`)                 | none — needs activation contract                                           | `admin`                  | not started |
| 9–23 | `apps/spine-fabric` (not the Console) | Spine Fabric store (`PLT-SFS-001…023`, 15 screens) | store contract, then the app's own loader                                  | `admin`                  | not started |

> **Spine Fabric is an application, not a Console page.** Fabric Home (`PLT-SFS-001`) is served by `apps/spine-fabric`
> through `loadFabricOverview`, which answers `signed_out` without a verified session so every panel reads
> "Not connected". A second store overview was briefly added inside the Platform Console (`414c4fb13`) and reverted in
> `c88cb22a8`: one surface owns this screen, and it is the application. Do not re-add a Console copy; extend the app.
> | 24 | `/` | Platform Overview (`PLT-HOME-001`) | `ConsoleHome` | any authenticated member | keep as is |

## Order of work

1. Spine Fabric's 15 screens (largest undesigned surface; six routes today, no store UI).
2. Configuration Manager, Capability Fabric, Connected AI Hosts — the three management screens with real inventory
   sources already in the app.
3. Integration Manager's tabs, which need the connectors contract.
4. Only then: auth wiring — session read, the `gate` column above, and the authenticated verification pass.

## Deliberate omissions

- No `getViewer()` in new screens; the two wired screens stay session-free. Pre-existing gated screens unblock through the
  flag instead of being rewritten.
- No default password, seeded user, or shared secret anywhere in the repository or its fixtures.
- No claim that any screen is authorized — the registry's `gate` column is a plan, not a fact. With the flag on, every
  gate is open, which is exactly why the flag refuses to run in production.
