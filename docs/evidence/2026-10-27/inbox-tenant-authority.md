# Inbox privileged-read authority

Date: 2026-10-27. Baseline: 4053fcefcf8e2257e6dce74420042ac82d74cdc7. Status: Proven locally; no deployment.

The tool BFF previously checked only bearer presence, optionally resolved an actor, then used the caller's x-tenant-id for a privileged Inbox SQL read. MCP rejection or transport failure could trigger that read. The BFF now requires Gateway-verified identity before any MCP/storage access, derives tenant/workspace from the actor, and rejects conflicting scope headers. This applies whether or not a bridge signing secret is configured.

HTTP 401/403 denials on either MCP transport are preserved, including non-JSON responses. HTTP 200 MCP tool errors and JSON-RPC errors cannot trigger local reads or retry through another transport; explicit method-not-found retains REST compatibility. A transport outage may use the local Inbox reader only under the already verified tenant.

## Proof

Node 22.19.0 and pnpm 10.4.1, DATABASE_URL unset: 24 route/actor tests passed, web TypeScript passed, 31 architecture checks passed and git diff --check passed. The new authority suite exercises the real actor resolver with fixture Gateway/MCP responses and an isolated privileged-reader spy. Forged sessions, mismatched scopes, unavailable validation and HTTP/envelope denials perform no privileged reads. Valid aggregation and degraded fallback use only verified tenant scope.

This is local fixture evidence, not a deployed cross-tenant penetration test. No SQL or provider request was sent to live services. Logs: /workspace/artifacts/release-consolidation/inbox-authority-{tests,types,architecture}.log.

## Limits and rollout

The local Inbox query's view-column mismatch, structured action producer, UI approval/outcome handling and finer message/workspace visibility remain separate work. This patch does not claim an operational Inbox or full release readiness.

Promote through TEST with tenant-isolation acceptance before production. Source rollback needs no migration; restoring the vulnerable fallback is not an acceptable release fallback. Trace: SPINE-AUTH → SPINE-UI → SPINE-SEC.
