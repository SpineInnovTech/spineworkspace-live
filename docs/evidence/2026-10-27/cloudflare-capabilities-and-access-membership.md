# Cloudflare capability preflight and direct MCP membership repair

2026-10-27. User supplied Cloudflare Pipelines, AI Gateway and MCP portal setup examples and confirmed R2 activation while the onboarding/release continuation was active. This follows dev integration PR #670 at `9dd25a44953f0e0781cc046a9ee7056c82d4134d`.

## Verified account state and bounded live actions

The connected Cloudflare account is `3b815e3cd31a7ce892c2c65ea8873387`. R2 listing now succeeds, initially with zero buckets. Created only `spineworkspace-files-staging`, the private test bucket already referenced by `services/iw-agent-runtime/wrangler.toml` FILES. Readback confirms managed public access disabled and zero custom domains. No objects were written and no production bucket or Worker was changed.

The existing AI gateway is `spineworkspace-ai-gateway`. The user's exact synthetic request (`openai/gpt-4.1`, “What is Cloudflare?”, max_tokens 512) was sent through the connected API using the requested gateway header. Cloudflare returned HTTP 402, code 2021: insufficient balance; add money or use BYOK. A metadata-only provider configuration read returned zero BYOK providers. No token was printed/rotated, no credit was purchased, and no inference success or Twin execution is claimed. The initial billing question was superseded by the founder’s routing correction: connected-host models are the default, with explicitly authorized Cloudflare intelligence routes where needed. No billing/BYOK choice is pending for this diagnostic. See [the routing correction](admitted-host-and-cloudflare-model-routing.md).

Both the legacy and v1 managed Pipelines inventories are empty; v1 streams and sinks are empty. MCP portal and portal-server inventories are empty. No example-named resources, portal policy, DNS change or public Access wall was created.

API readback/probe receipt: [cloudflare-capability-probe.json](cloudflare-capability-probe.json).

## Direct MCP Access authorization fix

Reviewing portal compatibility found that a valid Cloudflare Access identity could choose `x-tenant-id` without membership or receive a made-up tenant derived from email. Direct MCP auth now:

1. Resolves an active stored membership by signed subject; legacy membership-row IDs count only when principal_id is absent.
2. When subjects differ across identity systems, uses only the signed email claim to find existing active memberships. It performs no linking or provisioning. An inactive known subject cannot regain access through another principal's email membership; ambiguous identities are denied.
3. Treats the tenant header only as a selection among verified memberships. Missing multi-tenant selection, cross-tenant selection, missing DB and lookup failures all deny access.
4. Preserves the canonical stored principal and role. Known roles are normalized only at the legacy tool permission boundary; unknown roles receive no extra permission and a missing membership role falls back to Viewer.

All three production auth call sites now forward DB. Public signed app OAuth and trusted Gateway forwarding retain their existing paths. A portal still needs its Access policy, per-application audience configuration, upstream OAuth/host identity, and real user verification. This change is not a live portal certificate.

## Verification

- 80 checks across Access membership, ChatGPT, Claude, OAuth, context boundary and adversarial suites pass. New tests use real in-memory SQLite and include routed `/mcp` initialization through middleware and actor resolution, invalid tenant denial, inactive/ambiguous identity handling, relinked principal protection and protected-write role behavior.
- Access token verification is mocked in these membership tests; they verify membership authority after identity verification, not a live Cloudflare login.
- MCP TypeScript passes. New files lint clean; touched existing files retain their lint baseline. All 31 architecture checks and deployment policy pass. Documentation retains its 20 pre-existing violations.
- No Worker was published. The fixes need a guarded test deployment and real Access/OAuth verification before portal exposure.

## Placement in the same onboarding journey

Current initial-data/full-sync records already travel through Loader → queue → the repository's Pipeline Worker → canonical Spine. Managed Cloudflare Pipelines would be an additional archive/analytics stream or explicit adapter; sink delivery alone cannot establish canonical projection readiness. No managed stream is needed just to replace the current queue.

R2 supports the existing test runtime storage reference. Store attachments are a later concrete slice: Store expects R2_BUCKET, while its historical commented binding says FILES, and its database/files table and routing also need reconciliation. Unused Connector/Gateway/Knowledge FILES placeholders remain unbound.

The configured AI gateway identifier is not yet proof that every AI SDK route uses that gateway. Transport wiring must follow the existing model-admission resolver and preserve tenant/host authority; the billing probe is separate from that work. Public ChatGPT discovery/app OAuth must remain reachable; MCP portals are an optional organization-controlled entry and cannot add an interactive Access wall to that public flow.

Next: finish verified model inventory/execution bindings and test Worker/canonical-ingestion bindings, then prove first-data projection, an approved host action and independent readback. Migration 107 and production deployment remain untouched.

Rollback: revert the membership change before publication if validation fails; it contains no schema migration. The new empty private test bucket can remain for the existing declared test binding. Before deleting it, verify that no subsequently deployed Worker or stored data depends on it. No automatic rollback/deletion occurred.
