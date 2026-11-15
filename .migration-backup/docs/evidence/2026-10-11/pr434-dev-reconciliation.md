# PR434 dev reconciliation and host handoff audit

Integrated dev `8c2f665836db0a4e179f7d211cc19f61390e01ad` into the existing feature branch without rewriting remote history. Conflicts were limited to `apps/web/lib/auth/post-auth-destination.ts` and `apps/web/components/iw/layouts/workspace-shell.tsx`. Retained Gateway membership confirmation before the app cookie and direct My Work entry without a mandatory setup wizard. Incoming dev host-ingestion and canonical-writer commits remain intact.

Review found `entry_domain=founder` emitted a nonexistent dashboard. A failing test reproduced it; founder now targets its registered company-overview, as founderops already did. The existing optional-token observation variable in omni-router's credential-refresh test now matches `string | undefined`; its fresh-token assertion remains intact. This cleared the dependency compile failure without changing production credential handling.

## Checks on the integrated tree

- Auth and governed-workbench checks: 85 passed.
- Existing host estate, ownership, ingestion, dynamic provisioning and promotion-outbox checks: 56 passed. These are local contract tests, not live host probes or real provider ingestion.
- Omni-router fixture checks: 8 passed; shared dependency build: 13/13 tasks passed.
- Cloudflare TEST OpenNext build completed on the integrated tree. Existing ignoreBuildErrors remains; build success is not a typecheck pass.
- Scoped auth/shell ESLint, unresolved-conflict checks and whitespace checks against dev passed. Incoming dev contains unrelated whitespace warnings relative to the old feature head; these were preserved rather than normalized.
- Broad web suite: 1,576 passed / 1,588, 12 failed in department-provider-localhost, ia-sidebar and connectors-denial tests.
- Whole-app typecheck failed with two errors: the Work page exposes extra injected test props to Next's generated PageProps validator; assembled-route transport reads headers from an unknown-typed init. No type errors occurred in this reconciliation's changed auth files.

## Host model: verified source vs owner-supplied live facts

The owner describes Grok registration in `platform.host_environment_inventory`, `spine.connection_binding`, `platform.connector_connections` and `platform.capability_routes`, without transferring provider credentials. These live Neon rows were not independently read in this session. ChatGPT's tools have not been reported here, and this execution environment provides no connector to the Grok host's Gmail or Calendar.

Source supports cross-host visibility and owner-only execution in `services/mcp-connector/src/continuity-bridge.ts` (`get_available_actions`, `prepare_action`). Existing tests exercise owner_executes vs not_executable. However, `listCrossHostTools` currently reads D1 `tenant_integrations`, not the supplied Neon inventory/bindings. It reads top-level `metadata.host`; the host projection helper retains multiple account/host bindings in `metadata.accounts`, which this reader does not expand. A complete two-host connected-environment projection is therefore Partial, not a verified consequence of those registrations. No registry or execution-authority rewrite was introduced while resolving auth conflicts.

Public unauthenticated probes of Gateway `/mcp` and auth OAuth metadata returned HTTP 403 with Cloudflare error 1010, without an OAuth challenge. This proves this probe did not reach a usable handshake; it does not prove a user-authorized host connector cannot work. No browser/host OAuth login was completed.

The two original source envelopes exist only in the owning Grok session, according to the owner. The outbox schema repair remains distinct from recovery and successful writes. HTTP replay pointers remain intact. No new proof messages, tenant entity inserts, capability borrowing, app production deployment, Pages cutover or DNS changes.
