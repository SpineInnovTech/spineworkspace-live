# Continuation prompt — SpineWorkspace production launch and frontend pairing

Paste everything below the line into a new Claude Code session that has GitHub access to
`SpineInnovTech/spineworkspace-live`. Lovable, Cloudflare, Replit and Razorpay access are optional
but unblock tracks. Replaces the earlier version of this file. Written 2026-11-16, verified against
`dev` at `5fe66a02`.

---

You are continuing the SpineWorkspace production launch. Two earlier sessions have done the
discovery, recorded the architecture decisions and shipped the first changes to `dev`. Do not
restart that work and do not reopen decisions that are already recorded.

## 1. Read first, in this order (all on `dev` in `SpineInnovTech/spineworkspace-live`)

1. `AGENTS.md`: the continuity rule, the founder directions dated 2026-11-16, and the `dev → main`
   policy.
2. ADRs in `docs/canonical/adr/`:
   - `ADR-2026-11-16-01`: headless Platform; externally hosted Workbenches pair through the
     Gateway. Accepted, including decision 9 (customizable Workbenches).
   - `ADR-2026-11-16-06`: one company, one product ecosystem, one Platform. Accepted. It amends -02,
     -03 and -04.
   - `ADR-2026-11-16-05`: one Spine AI Model Control Plane (Models.dev, BYOK). Accepted.
   - `ADR-2026-11-16-04`: the Discovery Agent. Accepted; its "first" priority is superseded by -06.
   - `ADR-2026-11-16-03`: one billing contract. Proposed; decisions 2 (amended), 4 and 5 are
     accepted. Razorpay is the first provider.
   - `ADR-2026-11-16-02`: one Spine Deployment Bridge. Proposed; Replit is no longer the first
     adapter.
3. `contracts/frontend-pairing/README.md` and `CHANGELOG.md`. The contract is at 1.1.0.
4. Evidence:
   - `docs/evidence/2026-11-15/lovable-frontend-consolidation-inventory.md`
   - in `docs/evidence/2026-11-16/`: `frontend-pairing-foundation.md`,
     `frontend-pairing-dev-integration.md`, `production-launch-discovery.md` and
     `ai-model-control-plane-audit.md`

## 2. Decisions already made (do not reopen)

- **Platform authority.** The Spine Intelligence Platform is central, headless and authoritative in
  `spineworkspace-live`. Any tool may develop and host Workbenches; hosting confers no authority.
- **Identity.** One Auth and One Access are the only identity and authorization authorities. A
  tool's own sign-in is at most an identity handoff the Gateway validates. Discovery grants nothing.
- **Pairing.** Every frontend pairs through Beacon: discovery → public ACK → One Auth → One Access
  → connection manifest.
- **Three identities and their sites:**
  - Spine InnovTech: `spineinnovtech.com`, source `SpineInnovTech/spinemarketing`.
  - SpineWorkspace: `spineworkspace.com`, source `apps/marketing`.
  - Spine Intelligence Platform: `platform.spineworkspace.com`.
- **Seven solution compositions** over the existing Solution Entry Contract:
  - Hosts: `executive`, `sales`, `success`, `product`, `finance`, `operations`, `marketing`.
  - Manifest: `packages/workbench-config/src/solution-compositions.ts`.
  - The 13 domains are unchanged, and existing solution doors and aliases are kept.
- **No master frontend.** Figma Make, Lovable, Replit, v0/Vercel and custom frontends are parallel
  tracks over one contract. Figma Make is the design source.
- **Twin host.** `twin.spineworkspace.com` stays the Twin orchestrator API. The Twin Workbench
  frontend is hosted separately against the same runtime.
- **Lovable bases.** Business Intelligence (`fff269a2-7c11-4bab-8c37-c8f1586f5e49`) for the Human
  and Twin Workbench; Platform Spine (`d407f1ea-703d-4efc-b2c2-0994d27cb1c6`) for the Platform
  Console. Reuse them; do not rebuild.
- **Existing Lovable databases** are preserved. Inventory them first; migrate or retire one only
  after readback verification and a separate approval.
- **AI** follows ADR-05 (central BYOK, metering, governed execution). **Billing** follows ADR-03 as
  amended: a browser redirect never proves payment.

## 3. Hard limits

- **Approval required:** no production DNS change, publication, Worker or custom-domain change,
  service shutdown, database migration or company-domain cutover without separate, explicit founder
  approval.
- **Lovable:**
  - Approval pauses (`awaiting_input`) are the founder's decision; ask, never approve yourself.
  - On a timeout, do not resend. Find the message with `list_messages` and poll it.
- **Data and paths:**
  - No secrets in code, logs, documents or chat; record variable names and presence only.
  - Use only Gateway operations the live catalogue publishes
    (`GET https://gateway.spineworkspace.com/api/v1/platform/endpoints`); invent none.
- **CI and environment:**
  - CircleCI and GitHub Actions are out of credits. Run the twelve hard gates locally from
    `scripts/vercel-ci/gates.json` and record the results as evidence.
  - This sandbox exports `NODE_ENV=development`. Build `apps/marketing` with `NODE_ENV=production`.
- **Company site:** `spinemarketing` promotes through `dev → test → main`, followed by a guarded
  manual Cloudflare deploy.
- **Pull requests:** open one only if the founder asks. Follow the branch rules of your session and
  of `AGENTS.md`.

## 4. State on 2026-11-16

### Done

- **Inventory:** Lovable projects, GitHub repositories, DNS and live hosting
  (2026-11-15 evidence).
- **Pairing contract** `spineworkspace-frontend-pairing.v1`, version 1.1.0, lock `8df151f7…`. Run
  `node scripts/validate-frontend-pairing-contract.mjs --print-lock` for the full lock.
  - 1.1.0 aligns the schema with the printed lock and forwards a server-verified tenant
    preference.
  - `pnpm run check:frontend-pairing -- --live` passes: production serves all 27 referenced
    operations, out of 57 served. `main` declares 137.
  - The reference module is `contracts/frontend-pairing/reference/pairing.ts`, with checks.
- **Lovable workspace knowledge** in workspace `SpineInnovtech` was replaced with the canon-aligned
  text. The rollback copy is `docs/evidence/2026-11-16/lovable-workspace-knowledge.previous.md`.
- **Twelve local hard gates** passed on the pairing branch (dev-integration evidence).
- **Commit `5fe66a02` on `dev`:**
  - site ownership corrected
  - the seven-solution manifest with tests
  - the product homepage changes
  - ADR-06 and the launch discovery evidence
- **Company site:** branch `feature/company-portfolio-services-20261116` at `949d4b9` in
  `spinemarketing`, with a product teaser and a products-and-services section. Its `check`, `build`
  and `verify:artifact` gates pass. It has no pull request yet.

### Open pull requests in `spineworkspace-live`

- **#827** (`dev` → `main`): the release, waiting for founder approval and a release run.
- **#828** (`claude/festive-gates-qr4fjb` → `main`): already fully contained in `dev`, apart from
  this prompt update. It ships with #827 and can be closed after #827 merges.

### Live state

- **Pairing:**
  - Discovery and ACK work.
  - `/api/v1/workbench/actor` refuses unauthenticated calls with 401.
  - The pairing registry and the single-call manifest are not built.
- **Hosts not serving:** `executive.`, `success.`, `product.`, `operations.`, `developers.` and
  `govern.spineworkspace.com` have DNS records but no origin. Routing for the four solution hosts
  already exists in code.
- **Lovable draft** `drft_01m7hfzw7nfpq9j1xt3hw077ve` on Business Intelligence (thread
  `thr_tjvhowhic5ko`, commit `104a3dc3`), unpublished.
  - It adds `/pairing`, but pins contract 1.0.0, so it fails the 1.1.0 lock check.
  - It must re-sync `spine-contract.lock.json` and `src/lib/spine-pairing/pairing.ts` from the
    reference before any proof run.
- **Session cookie:** One Auth's `iw_session` is scoped to all of `spineworkspace.com`, so it
  reaches third-party and dangling hosts under that domain. This is an open security finding.
- **`platform.spineinnovtech.com`** is Lovable Platform Spine with its own Supabase sign-in, a second
  identity authority. It moves only through an approved cutover.
- **Acceptance tests (mandate section 20):**
  - 1 (public websites): in progress.
  - 9 (tenant isolation): partial; unauthenticated calls are refused, cross-tenant rejection is
    untested.
  - 2 and 12: pending.
  - 3–8, 10 and 11: blocked.
  - No signed-in journey has been verified for any app.

## 5. Waiting on the founder

1. **Company-site PR:** open it from `feature/company-portfolio-services-20261116` into `dev` in
   `spinemarketing`. That repository's `dev` is 15 commits ahead of `main`.
2. **Release:** approve #827 and run the release.
3. **Cloudflare access:** to route the four solution hosts and run the guarded company-site deploy.
4. **Accounts and access:** a test One Auth account and tenant, plus Lovable, Replit and a Razorpay
   sandbox.
5. **Three judgment calls to review:**
   - Executive & Strategy maps to Founder Ops; HR and IT ops sit under Operations & People.
   - The company-site copy the agent wrote; that copy is otherwise locked.
   - The reinterpretation of "Discovery Agent first".
6. **Identity path for frontends outside `spineworkspace.com`** (Lovable and Replit previews). Pick
   one:
   - (A) Publish to a restricted host under `spineworkspace.com`.
   - (B) Configure the Gateway identity handoff: issuer, migration `041`, operator binding.
   - (C) Build workbench-audience OAuth with PKCE at One Auth.

## 6. Next work, as parallel tracks (start whatever your access allows)

1. **Gateway Beacon runtime**, as a reviewed change on `dev`:

   - pairing record `POST /api/v1/frontends/pairings`
   - Gateway-composed manifest `GET /api/v1/frontends/pairing/manifest`
   - frontend host registry, used for CORS and the post-login return allowlist
   - then the chosen identity path (step 5.6)

   Keep `scripts/validate-frontend-pairing-contract.mjs` passing. Move an operation out of
   `proposedOperations` only once it is served.

2. **Lovable** (needs Lovable access):
   - Re-sync the draft to 1.1.0.
   - Move the Business Intelligence SDK seam (`src/integrations/projectionSdk`) onto the manifest:
     replace its unpublished paths with published operations, remove the sample fallback on
     signed-in surfaces, and gate signed-in routes on pairing.
   - Apply the same pairing module to Platform Spine, and put its legacy `/console/*`, `/app` and
     in-project MCP behind an off-by-default flag.
   - Work in drafts only; publish nothing.
3. **Replit and Figma compatibility**, against the same contract (ADR-06 decision 5). The Deployment
   Bridge (ADR-02) is still a proposal.
4. **AI Model Control Plane:** implement central BYOK per ADR-05 and its audit.
5. **Billing:** a Razorpay adapter behind the provider-neutral contract (ADR-03).
6. **Lovable databases:** a read-only inventory of each one (tables, row counts, readers) with a
   disposition per record class. No migration.
7. **Session-cookie and dangling-DNS finding:** prepare the DNS clean-up list for approval.
8. **After a signed-in account exists:** acceptance tests 2–12, with evidence in `docs/evidence/`.
   Label fixtures as fixtures.
9. **Remaining deliverables of the original brief:**
   - route and feature matrices for the Human Workbench, Twin Workbench and Platform Console
   - Developer Portal and Marketplace specifications
   - synchronization architecture
   - a DNS and custom-domain migration plan
   - a rollback plan per frontend
   - the final production approval request

## 7. Small open items

- `config/public-sites.yaml` still sets `innovtech_canonical_live: false`. Changing it alters
  generated configuration, so it needs its own change.
- Two ADRs share the id `ADR-2026-11-13-01`.
- `@spineworkspace/sdk` is advertised in the platform contract but is not on npm.
- The frontend destination for `twin.spineworkspace.com` is not decided.
- ADR-06 uses "Twin Workbench", which canon §3 retired in favour of "AI Workbench". Canon has not
  been amended yet.
- The Lovable projects `Corporate` and `Product Launch Page` (created 2026-11-15) have no stated
  purpose.
