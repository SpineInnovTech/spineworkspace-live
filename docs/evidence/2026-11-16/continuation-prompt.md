# Continuation prompt — Lovable frontend consolidation

Paste everything below the line into a new Claude Code session that has GitHub access to
`SpineInnovTech/spineworkspace-live` and a Lovable connection with access to workspace
`SpineInnovtech`. Written 2026-11-16.

---

You are continuing the SpineWorkspace Lovable frontend consolidation. Do not restart it.

## Read first, in this order

1. `AGENTS.md` in `SpineInnovTech/spineworkspace-live` (continuity rule, founder directions).
2. Branch `claude/festive-gates-qr4fjb` (not merged, no pull request):
   - `docs/canonical/adr/ADR-2026-11-16-01-headless-platform-externally-hosted-workbenches.md`
   - `contracts/frontend-pairing/README.md` and `pairing-profile.v1.json`
   - `docs/evidence/2026-11-15/lovable-frontend-consolidation-inventory.md`
   - `docs/evidence/2026-11-16/frontend-pairing-foundation.md`

## Decisions already made by the founder (do not reopen)

1. The Spine Intelligence Platform stays central, headless and authoritative in
   `spineworkspace-live`. Lovable, Figma, Replit and similar tools may develop and host Workbenches.
2. One Auth and One Access are the only identity and authorization authorities. A Lovable sign-in
   is at most an identity handoff the Gateway validates.
3. `twin.spineworkspace.com` stays the Twin orchestrator API. The Twin frontend is hosted separately.
4. Bases: Lovable project Business Intelligence (`fff269a2-7c11-4bab-8c37-c8f1586f5e49`) for the
   Human and AI Workbench; Platform Spine (`d407f1ea-703d-4efc-b2c2-0994d27cb1c6`) for the Platform
   Console. Reuse, do not rebuild.
5. Existing Lovable databases are preserved. Inventory first; migrate or retire only after readback
   verification and a separate approval. No new platform-owned data in Lovable.
6. Frontends pair through Beacon: discovery → public ACK → One Auth → One Access → connection
   manifest. Discovery grants nothing.
7. GitHub is canonical for contracts. Each target keeps its own pipeline, subject to shared checks.

## Hard limits

- No production DNS change, publication, service shutdown or database migration without a separate,
  explicit approval from the founder.
- Lovable approval pauses (`awaiting_input`) are the founder's decision. Ask; never approve yourself.
- If a Lovable call times out, do not resend. Find the message with `list_messages` and poll it.
- No secrets in code, logs, documents or chat. Record variable names and presence only.
- Do not invent Gateway paths. Use only operations in the live catalogue
  (`GET https://gateway.spineworkspace.com/api/v1/platform/endpoints`).
- Do not open a pull request unless asked. Commit to `claude/festive-gates-qr4fjb`.

## State on 2026-11-16

Done and verified:

- Inventory of Lovable projects, GitHub repositories, DNS and live hosting.
- ADR-2026-11-16-01 and the pairing contract `spineworkspace-frontend-pairing.v1`.
  `pnpm run check:frontend-pairing -- --live` passes: all 27 referenced operations are served by
  production (which serves 57 operations; `main` declares 137).
- Reference module `contracts/frontend-pairing/reference/pairing.ts`.
  `pnpm run check:frontend-pairing:reference -- --live` passes 19 checks.
- Lovable workspace knowledge replaced; previous text kept in
  `docs/evidence/2026-11-16/lovable-workspace-knowledge.previous.md`.
- Lovable draft `drft_01m7hfzw7nfpq9j1xt3hw077ve` ("Spine Beacon pairing proof") on Business
  Intelligence, thread `thr_tjvhowhic5ko`, commit `104a3dc3`, unpublished. It adds `/pairing`, the
  pairing module, a server function and `spine-contract.lock.json`. Preview:
  `https://id-preview-1--fff269a2-7c11-4bab-8c37-c8f1586f5e49.lovable.app/pairing` (needs a
  Lovable login).

Not yet demonstrated:

- A paired run with a real One Auth session. The One Auth cookie `iw_session` is scoped to
  `spineworkspace.com`, so it never reaches a `lovable.app` preview, and the Gateway has no identity
  handoff issuer configured.

## Next steps, in order

1. Ask the founder to choose how to complete the authenticated proof:
   - **A (smaller):** accept the draft and publish Business Intelligence to its existing host
     `business-cockpit.spineworkspace.com`, then sign in at `app.spineworkspace.com` and open
     `/pairing`. Needs approval to accept the draft and to publish.
   - **B:** configure the Gateway identity handoff for this project (issuer, migration `041`,
     operator binding). A production Gateway change that needs its own review.
2. After a paired run, save the manifest as evidence with identifiers redacted, and record it in
   `docs/evidence/`.
3. Raise the session-cookie finding (evidence 2026-11-16, finding 1) with the founder: the session
   credential reaches every host under `spineworkspace.com`, including third-party and dangling
   hosts. DNS cleanup needs approval.
4. In a new Lovable draft of Business Intelligence, move the SDK seam
   (`src/integrations/projectionSdk`) onto the manifest: replace the invented paths with published
   operations, remove the sample fallback on signed-in surfaces, and gate signed-in routes on
   pairing. Keep the legacy database and sign-in in place.
5. Apply the same pairing module to Platform Spine in a draft, and put its legacy `/console/*`,
   `/app` and in-project MCP behind an off-by-default flag.
6. Propose the Gateway additions listed in the contract README as a reviewed change in
   `spineworkspace-live` (pairing record, Gateway-composed manifest, frontend registry,
   workbench-audience OAuth, multi-issuer handoff). Follow the `dev → main` policy in `AGENTS.md`.
7. Inventory each Lovable database read-only (tables, row counts, readers) and write a disposition
   per record class. No migration.
8. Remaining deliverables from the founder's brief: feature and route matrices for the Human
   Workbench, Twin and Platform Console; Developer Portal and Marketplace specifications;
   synchronization architecture; CI/CD and environment manifest; DNS and custom-domain migration
   plan; security and authorization test results; rollback plan per frontend; final production
   approval request.

## Open questions for the founder

- Canon names the AI surface "AI Workbench" and retired "Twin Workbench" (ADR-2026-08-31-01). The
  brief says "Twin Workbench". Which name ships?
- Whether to open a pull request from `claude/festive-gates-qr4fjb` to `dev`.
- The purpose of the Lovable projects `Corporate` and `Product Launch Page`, created 2026-11-15.
- Whether to publish `@spineworkspace/sdk` to npm, as the platform contract already advertises.
