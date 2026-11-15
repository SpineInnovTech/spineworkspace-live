# CS/TAM platform integration foundation — PR #794

Continue the existing Account Success and TAM frontends against one shared Spine
platform. This increment closes the Twin merge and the portable identity/read
contract. It does not claim that a deployed Lovable frontend has been connected.

Source parents: PR #794 `5e03b92364c9150c93f0e2779c1ca7eee2c68e67` and
`v0/dev-merge-pass-20261105` `099189ff07502fc229c88d9e97b39d3df699612e`.

## Implemented

- Reconcile incoming Twin Home with the existing business-record picker and
  returned context summary. Keep one mounted composer, workspace/principal/tenant
  isolation, bounded cursor pagination, and explicit uncertain outcomes.
- Obtain a fresh per-user JWT through the approved Neon client's `token()` API.
  No new identity broker, provider credentials, cookie-sharing scheme, or cached
  credential fallback. Gateway remains the cryptographic and membership authority.
- Capture the requested organization with the access token for each SDK call.
  The organization is a selection hint, never a grant. Abort stale reads when
  frontend identity or selection changes; do not automatically retry commands.
- Publish typed SDK methods for entry, discovery, canonical profile/composition,
  entity context, bounded context assembly and the existing HTTP canvas envelope.
  Preserve the legacy Workflow projection method explicitly for compatibility.
- Verify the built-in projection audience against exact configured frontend
  origins. Unregistered, wildcard, malformed and insecure remote origins do not
  become projection audiences. This code does not register any live origin.
- Correct the legacy connector-registration payload to the serving handler's
  `provider` field. Registration is not proof of provider authorization.

## Verification

- Twin focused Node 22 checks: **42 passed**. Includes scope isolation,
  pagination, context selection, errors and uncertain POST outcomes.
- Platform suite: **21 files, 141 passed**; Platform typecheck and production
  build passed. No deployment was performed.
- SDK suite: **5 files, 58 passed**. Token/tenant snapshots, cross-realm promises,
  cancellation during credential and response reads, denied scope and wire
  contract mappings are covered. ESM, CJS and declaration builds, package dry-run,
  and packaged imports including `./neon-auth` passed.
- SDK-to-Gateway tests use two separately configured CS/TAM origins. The
  canonical ProjectionEngine returns the same current tenant account, omitting
  historical and foreign rows. The identity and canonical store are fixtures;
  this is not a live browser or identity-provider proof.
- HTTP canvas tests exercise real SQLite membership and workspace scoping,
  including selected organization, revoked membership and denied foreign tenant.
- Hosted test D1 activation: **passed in 142.77 seconds**. Details below.
- Full Gateway suite: **109 files passed; 1,212 tests passed, 5 skipped and 11
  existing TODOs** (6 skipped files). Includes the HubSpot company fixture for
  governed execution, independent readback and resumption of the same Work item.
- Combined Platform/Gateway/SDK type checking: **15 tasks passed**. Architecture,
  evidence and whitespace checks passed. CI is recorded against the final PR head.
- Public contract consistency: **57 operations and 47 SDK routes passed** the
  drift check; the 9 contract-generation tests passed after the catalogue update.

The scoped root lint task has no configured tasks for these packages. Explicit
lint passes for the new/changed SDK files and new Gateway modules/tests. The
large existing Gateway entrypoint retains 29 pre-existing lint errors (31 on
the prior head; no added violations). Full SDK lint also reports 23 errors in
untouched legacy files. These are separate from the affected typecheck/build
and test results above; no broad lint cleanup is included in this increment.

## Hosted test D1 activation

Only `spineworkspace-spine-test`, database
`6d70293f-713a-4545-98be-0f45a3b339d4`, was used. Local handlers exercised real
Gateway admission, connection/grant ownership, Loader and all eight Pipeline
stages. HubSpot and Nango were fixtures and external provider traffic was blocked.

Activation run:
`f8ae2cfc4c21ffb929e2d6e8334db510113f3b13da8f6be74f211726e7b51950`.
Synthetic tenant: `fixture-act-tenant-d840c1a8777245b992a4bf25ad2be918`.

The run first blocked when the hydration owner was unavailable, resumed the same
identifier, reported incomplete coverage before intake, then independently read
the stored account and hydration hash. Projection invalidation and persisted
configuration verification completed; reloading the same run returned `ready`.
This proves activation resumption, not a new live business Work execution.

Before cleanup: 1 activation run, 7 steps, 9 evidence records, 1 configuration,
1 hydration plan, 1 account and 1 hydration receipt. After cleanup, all **14**
touched fixture tables contained **zero** rows for this synthetic tenant.

Context invalidation used the actual Context Fetch handler with an isolated
local SQLite nonce/event store. The first attempt correctly stopped at a 503
because the harness passed D1 numbered placeholders as positional Node 22 SQLite
parameters. Fixing that local adapter allowed the full rerun to pass. The first
attempt's fixture cleanup also passed. No runtime authorization check was weakened.
Optional Pipeline diagnostic logging was unavailable in this bounded harness;
the canonical account and authoritative hydration receipt were independently read.

## Remaining acceptance boundaries

- Existing Lovable project IDs, browser sessions and origin registrations remain
  unverified. Their archived CS/TAM UI is not changed or replaced by this PR.
- Register the actual frontend origin with the existing Neon application and the
  selected nonproduction Gateway before browser acceptance. Verify sign-in,
  renewal, logout, selected organization, and clearing stale frontend data.
- Bind the existing frontend screens to these SDK methods, then prove one shared
  account workflow through durable Work, separate approval, execution, independent
  readback and same-Work resumption. Earlier HubSpot fixtures remain the provider
  proof boundary until a live nonproduction test is authorized and ready.
- No Spine production deployment, schema/configuration change, Nango credential
  change, package publication, or live HubSpot action was performed.
