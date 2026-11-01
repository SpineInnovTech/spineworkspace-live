# Transfer the reviewed solution domains with the Worker-scoped API

Production pipeline 386 validated and published candidate fc41f2f294b1327afe1f95e85ebceeb23756f4eb. Web's live Neon sign-in smoke passed, proving the theme bootstrap repair. Both frontend versions activated, but the first custom-domain ownership transfer returned HTTP 409. The release rolled all five Workers back; independent API reads confirmed the prior versions and original domain ownership were restored. No success release tag was created.

The account-level custom-domain PUT does not take over a hostname from another Worker. The installed Wrangler uses the Worker-scoped `domains/changeset` preview and `domains/records` publication endpoints with explicit existing-origin takeover. The revised executor uses that API, preserves unrelated production domains across zones, rejects DNS conflicts and changes outside the saved snapshot, and keeps existing DNS replacement disabled.

Rollback uses the same API to transfer original hosts back and remove newly created hosts. If an owner's restoration fails, another owner's cleanup preserves the still-live transferred hosts while continuing independent recovery. It never replaces a foreign owner's route, and that conflict does not suppress independent rollback work.

Proof: 126 focused route, release-plan and production-boundary tests passed. The actual revised apply function was exercised against Cloudflare's read-only state and changeset preview, with an intentional stop before PUT. Cloudflare accepted exactly 18 Marketing origins: 15 ownership changes, one RevOps addition, zero removals, and zero DNS conflicts. No live routing mutation occurred during this proof.

The corrected candidate still requires final CI, lane promotion, protected publication, and all 16 live solution-door checks. This is source and preview evidence, not deployment completion or authenticated user-journey acceptance.

Trace: SPINE-OPS → SPINE-VERIFY → SPINE-UI.
