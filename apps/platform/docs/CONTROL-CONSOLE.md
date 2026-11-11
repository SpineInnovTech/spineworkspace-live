# Platform operator Console

The four operator panels use `/api/v1/control-console/{tenants,releases,incidents,access}` through Gateway. The browser and Console hold no operator signing key or direct database credential.

## Authority

Gateway resolves the current product session and membership, checks the expected workspace, then signs the exact owner method, path, body digest, principal, tenant and workspace for 30 seconds. `TENANTS_GATEWAY_ASSERTION_SECRET` must match the Tenants owner's `CONTEXT_GATEWAY_ASSERTION_SECRET`. These are secret references, never client configuration. A missing binding fails closed.

Tenants independently verifies that assertion, active owner/admin membership, active operator tenant, workspace ownership, and an explicit current `platform_operators` grant. An ordinary customer administrator or a Console visibility flag cannot grant operator access. Expired or revoked grants are rejected. `observer` permits reads; `operator` also permits the bounded changes below. Mutation triggers check authority again at commit, so intervening revocation prevents both the change and its audit event.

`SPINE_PLATFORM_OWNER_TENANTS` controls Console navigation visibility only. It must list the selected operator tenant to open the Control layout; it does not replace the owner grant. Initial grants and revocation require reviewed administration. Migration `services/tenants/migrations/0015_operator_console.sql` creates no grants and does not auto-enroll a tenant, email address or administrator.

## Panels and actions

| Panel              | Owning evidence                                                                            | Supported operation                           | Independent readback                                        |
| ------------------ | ------------------------------------------------------------------------------------------ | --------------------------------------------- | ----------------------------------------------------------- |
| Tenants            | Tenants directory, actual active-member and workspace counts                               | Rename an existing tenant display name        | Directory record plus immutable change event                |
| Releases           | Read projection of Deployment MCP's `deployments` ledger in the existing shared D1 binding | Review the exact observed deployment revision | Stored review and whether the deployment has since changed  |
| Drift & Incidents  | Durable operator incident ledger                                                           | Record, acknowledge, resolve, reopen          | Exact incident revision and immutable event                 |
| One Access Console | Current operator grant, membership and selected workspace                                  | Refresh diagnostics                           | Fresh owner-authorized response; no privilege-grant control |

Release review does not publish, roll back, approve a production release, or prove the current live version. The retained deployment owner remains the only deployment writer. No provider call is made by these panels. Tenant rename does not provision resources or change billing, membership or tenant status. Incident resolution records an operator decision; it does not infer service recovery.

All writes carry a stable request key and audit reason. Exact retries return the original immutable event, changed payloads conflict, and stale record revisions are rejected. The audit insert and rename/incident mutation commit together through SQLite triggers. Tenant names use a monotonic operator revision, including when multiple edits share a timestamp. Release review inserts only while every observed public deployment field still matches. The UI waits for a separate owner read containing the immutable event before displaying confirmation.

## Local readiness and limits

- Apply `0015_operator_console.sql` through the retained Tenants migration process before enabling the owner routes. The existing Deployment MCP ledger migration is also required for Releases. Neither migration was applied remotely in this repair.
- The release read projection deliberately depends on the existing shared database binding. If those owners move to separate databases, replace this projection with an authenticated Deployment-owner reader; do not create an independent release-state writer.
- Lists are bounded to 100 records and expose truncation. Failed or malformed database reads are unavailable, not empty-success responses. No provider error body, tenant settings, user email or secret is returned.
- The browser tests use synthetic operator sessions and a loopback Gateway fixture. Owner tests use actual SQLite schemas, assertions, trigger transactions and concurrent-state changes. Neither is live operator enrollment or production verification.
- Production publication, real operator enrollment, migrations and secret binding remain a separate future release after local verification and the user's CI/release decision.
