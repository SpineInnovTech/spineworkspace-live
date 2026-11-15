# Consolidated release repair batch

Founder direction: complete the remaining fixes locally, validate the integrated
result, then integrate into dev and push once. Base: dev
`48ab1fe42ed873ce9177c65c3d2f16a315cfa36c`; PR #695 is already merged and its
source head passed CI. No per-fix PR or push is part of this batch.

## Scope and order

1. Repair the verification runner's stale commands and false-green paths.
   Separate local fixture evidence from public production smoke and real
   authenticated acceptance. Preserve proxy/TLS policy and isolate fixture data.
2. Make D1-first onboarding durable and non-blocking for canonical registration;
   preserve verified membership, recover missing primary workspaces, and expose
   truthful per-provider initial-data states without discarding healthy sources.
3. Restore pending action review from the existing signed authority store after
   reload. Bind plans and retrieval to verified actor/tenant/workspace/context,
   keep uncertain submissions blocked, and provide the actual action-ledger
   schema prerequisites.
4. Repair tenant-scoped canonical writes, immutable revisioned retry intents and
   stale-write fencing; preserve unorderable historical intents for review.
   Repair goals' tenant references, source-binding versions and exact replay
   event handling. Prove new migrations on isolated SQLite/PostgreSQL only.
5. Close reachable dependency/input-admission risks with compatible updates and
   bounded request parsing. Preserve model admission and provider ownership.
   Repair the identified Knowledge source-access boundary: verified private
   service hops, current membership, explicit source owner/workspace scope and
   mandatory viewed revisions. Keep source consent separate from organizational
   publication. Preserve scoped host search and remove the traced unowned private
   memory fallbacks; do not expand this into a general Knowledge redesign.
6. Finish accessible workspace search, approved branding and truthful controls;
   resolve actual route ownership conflicts using existing served routes and
   authorized navigation. Keep all thirteen domains and declared aliases in scope.

## Validation and completion

Review each focused fix locally, then run the combined runtime, authority,
architecture, release/verification and dependency checks. Build the affected
frontends and run the explicit nested Playwright suites serially using isolated
fixtures. Capture desktop/mobile evidence where UI behavior changed. Record
exact passed/failed/blocked results, baseline debt and migration prerequisites
before committing the integrated source and performing the single dev push.

All required production schema/binding changes remain separate, reviewed rollout
actions. No live database or provider action is part of fixture verification.
Real Descope signup, authorized ChatGPT consent, independent action readback and
return/resume remain live acceptance requirements after bounded publication.
The runtime's CircleCI API/Descope network restriction is an external access
blocker; it must not be concealed by weakening CI or changing credentials.
