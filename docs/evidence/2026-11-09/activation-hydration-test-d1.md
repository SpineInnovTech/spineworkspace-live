# Activation hydration on PR #794

An authorized workspace HubSpot sync carries its exact binding and workspace
from Loader into Pipeline. Loader stamps the observation after resolving the
workspace binding and checking company read permission in the binding and
the broker token metadata. Pipeline saves a SHA-256 receipt with the
normalized D1 account in one transaction. Its internal read checks the
current binding, workspace, authorization revision, permission, saved row
and content digest. The receipt expires 24 hours after extraction. A retry
retains the original extraction time.

Gateway uses the tenant-owned Marketplace connection and the Integration
Manager's explicit binding attestation. The attestation must name the exact
Loader binding and precede the observation. The owner supplies coverage for
the account domain. Activation verifies the persisted config version and
hash, then re-reads the Pipeline evidence. A changed receipt clears the
saved coverage and returns the same run to hydration. Personal grants use
their separate Work path.

## Test D1 schema

Cloudflare D1 confirmed the database name `spineworkspace-spine-test` before
applying the additive Tenant migrations `0012` and `0013`, the Marketplace
connection migration `032`, and Pipeline migration
`0016_workspace_hydration_evidence.sql`. These changes were scoped to the
hosted test database.

## Hosted fixture run

The actual Gateway HTTP handler verified a signed fixture session and its
workspace membership. Marketplace discovery exposed the tenant-owned
fixture connection. Repeating the start operation returned the same run.
Hydration first blocked with Pipeline unavailable, then stayed partial
after resume while the owner had no persisted coverage.

Loader read one fixture HubSpot company, and all eight Pipeline stages ran.
Hosted test D1 recorded one company and one receipt in the same batch.
Gateway observed the owner's digest, invalidated context, and independently
re-read both the saved configuration and the Pipeline evidence. The same
run reached `ready` and a separate Gateway request reloaded that status.
Test D1 contained one run, seven step rows, one config version, one
hydration plan, one company and one receipt before cleanup. All 14 touched
tables had zero rows for the synthetic tenant after cleanup.

Gateway, Marketplace, Loader and Pipeline used hosted test D1 through a
local database adapter. The real Context Fetch handler used an isolated
local store for its signed request and matching workspace/config invalidation.
The successful run used only HubSpot and Nango fixtures with outbound
provider traffic blocked. An earlier local test sent a synthetic-token
HubSpot read that received HTTP 401 before its transport fixture was fixed.
Spine production and the hosted Worker fleet were untouched.

## Checks

- Gateway passed 1,193 tests using its service test configuration on Node
  22.19.0. The Loader, Connector Sync, and Pipeline suites passed 366 tests.
  Loader's workspace intake regression verifies that only a service-authenticated
  request can stamp coverage provenance. The account fixture ran through all
  eight Pipeline stages before the coverage owner returned a digest.
- The coverage regressions exercise queue-only state, unauthorized reads,
  cross-workspace denial, changed account content and revoked or replaced
  bindings. The run regression exercises resuming the same run after
  evidence changes before verification.
- Gateway and Pipeline type checks, the Loader type check with declaration
  output disabled, focused ESLint, architecture boundaries and patch
  whitespace passed.

## Rollout boundary

The runtime needs the Pipeline migration before enabling the new writer and
reader, along with the existing internal service secrets and a verified
tenant-owned Marketplace reference. The rollout scope is operational
account coverage in D1. Canonical Neon persistence, complete HubSpot sync
and other domains are outside this proof. Reverting the application change
restores the prior activation behavior. The additive receipt table can stay
in place during a rollback.
