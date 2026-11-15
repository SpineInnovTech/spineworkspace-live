# Documentation, runtime ownership, and naming parity review

Date: 2026-11-01. Trace: SPINE-CTX → SPINE-UI → SPINE-VERIFY → SPINE-OPS.

Scope: read-only source/configuration audit at `b905571edca08f0b38d395ea801d808a0e5b5d32`, followed by contained documentation corrections in the combined memory-review transport candidate. No source code, account, credential, deployment, or database mutation was performed by this audit. The public-docs claims below were confirmed in navigated MDX source (`apps/docs/docs.json`); their currently published site version was not inspected.

No additional blocker to the bounded ChatGPT → received-record → Approvals proof was established. The already known observation authorization, Web memory-review transport, missing production memory tables, and stale Pipeline/Context Fetch deployment issues belong to the release workstream, not new findings from this audit. Publication and actual ChatGPT ingestion remain separate acceptance steps.

## Prioritized findings and bounded corrections

### P1 — Connection availability was presented as automatic discovery and complete sync

**Before:** `apps/docs/integrations/connected-ecosystem.mdx:7` claimed automatic discovery; `apps/docs/integrations/crm.mdx:7–13` promised every domain's CRM context and full provider sync; `apps/docs/the-solution/unified-workbench.mdx:15` promised automatic source writeback from view edits.

**Actual:** `services/gateway/src/initial-data.ts:58–77` returns `awaiting_host_data` for host/managed references and admits only the unique expected Nango OAuth connection. `services/mcp-connector/src/continuity-bridge.ts:2647–2679` queues host observations; `services/pipeline/src/host-observation-staging.ts:74–96` stages them for review. Neither step enumerates every app in ChatGPT or performs source writeback.

**Impact:** A user can connect a host and reasonably expect populated dashboards and writable source records that have not been established.

**Correction:** The three public pages now explain explicit source sharing, separate provider admission, review, and verified outcomes. They do not claim live host acceptance. Complete the source call → persisted record → visible reload proof described in [connected-host evidence](connected-host-customer-zero.md).

### P1 — A canonical write does not establish Workbench visibility

**Actual:** `services/pipeline/src/canonical/canonical-writer.ts:39–65,478–506,526–561` writes `spine_entities` first, promotes only an explicit type subset to `spine.current_entities`, and logs a failed read-model promotion without undoing the write. `entity-type-map.ts:265–276,305–307,321–323` maps source Task/Ticket/Repository/Invoice types that are absent from that promotion allowlist. `services/spine/src/neon-workbench.ts:598–612` reads the separate `spine.current_entities` view.

**Impact:** Even successful provider ingestion cannot substantiate the former “every domain” claims. Approved host memory is a further, deliberately separate plane.

**Correction:** CRM docs and the [runtime map](../../operations/current-runtime-ownership.md) state this limitation. No schema expansion or writer redesign is included. For the bounded host proof, show the received record in Approvals; for any later Flow A claim, prove the exact supported record in its destination view.

### P2 — Identity authority was confused with provider-token ownership

**Before:** `apps/docs/platform/one-auth.mdx:10–15` assigned upstream OAuth refresh, encrypted provider credential storage, and universal immutable credential receipts to OneAuth. `apps/auth/README.md:4` claimed the production auth hostname for the legacy app.

**Actual:** `apps/web/app/api/auth/session/route.ts:4–7,38–43` verifies Neon Auth credentials. `services/gateway/wrangler.toml:594–607,627–633,831–840` owns the auth hostname and serves projection authority through Gateway entrypoints. `apps/auth/components/platform-handoff-sign-in.tsx:5,20–25,37–46` still emits a Descope handoff, not the current Neon session flow. Host credentials remain host-owned; the Nango compatibility path is distinct from identity/membership authority.

**Correction:** Public One Access docs separate identity, membership, MCP consent, and source access. The legacy auth README now says not to deploy or extend it as a second identity authority. Deprecated Descope-named exports in Web actually mount Neon Auth (`apps/web/components/providers/descope-auth-provider.tsx:28–38`); these are intentional compatibility aliases, not evidence of concurrent product providers.

### P2 — Obsolete deployment plans could recreate competing services

**Before:** `services/workbench/STATUS.md` and `OPENNEXT.md` described a separate mandatory Workbench Worker and an uninstalled OpenNext adapter. `docs/operations/cloudflare-platform-strategy.md:8–22` said CircleCI had been replaced and Web had TEST configuration only, without the supersession warning present in neighboring cutover guides.

**Actual:** `apps/web/wrangler.jsonc:87–120` declares production OpenNext Web with Gateway transport. `apps/web/app/api/workbench/assembled-route/route.ts:50–72` handles the current assembled route. `scripts/release/circleci-release-plan.mjs:9–29` excludes the Workbench scaffold. The [current release policy](../../operations/circleci-daily-release-policy.md) specifies protected, on-demand releases and the GitHub fallback.

**Correction:** Supersession banners preserve historical plans and point to current ownership. The new runtime map distinguishes logical service, binding, Worker name, public host, and release lane. No Workers or routes were created, renamed, or removed.

### P2 — One concrete Worker-name mismatch remains outside this release

`services/gateway/wrangler.toml:819–821` targets `spineworkspace-folder-watcher`; `services/folder-watcher/wrangler.toml:74–76` declares `folder-watcher-prod`. Gateway currently uses the binding in its dependency health list (`services/gateway/src/index.ts:2036`); no host-review ingress dependency was found. Existing deployment/alias equivalence was not verified, so this is **Conflicting configuration**, not a proven production outage.

Smallest next action: inspect the existing Worker and custom-domain owner before choosing the intended name. Do not rename a live Worker or deploy a duplicate merely to make text agree. This audit records the mismatch without widening the release.

### P2 — Parent-company and transactional-email names diverged

**Before:** `apps/docs/company/about-spineworkspace.mdx:7,13–14` identified SpineWorkspace as both company and product, conflicting with the constitutional naming rule. The release owner separately observed signup email branded `iw-evolutional-memory` during the live verification journey.

**Correction:** The About page now names **Spine InnovTech Private Limited** as parent and **SpineWorkspace** as product/platform. The release owner reports a narrowly scoped Neon Auth display-name update to `SpineWorkspace`, confirmed by `get_auth` readback on the same configured identity branch, endpoint, and provider ID. A newly generated email's visible branding has not yet been retested. The live email observation and configuration readback are reported by the release owner; this audit did not inspect a mailbox or modify auth settings. No recipient, verification code, or customer content is retained here.

The identity branch and canonical Hyperdrive branch are intentionally distinct responsibilities; this naming repair does not justify merging or retargeting either database.

## Non-findings and limits

- The September service inventory expressly describes dated, runtime-unverified evidence. Its old zero-binding status is not a new claim that today's MCP Worker has no bindings.
- Canonical architecture diagrams are explicitly target/binding architecture, with measured status sections. Implementation gaps do not authorize rewriting the canon.
- `mcp.spineworkspace.com`, `mcp-gateway.spineworkspace.com`, and the private MCP Pool are distinct surfaces. They are not duplicate customer installations or interchangeable endpoints.
- Current Marketing and Web production custom domains are disjoint. Historical TEST configurations are not requirements to recreate a removed fleet.
- The audit did not prove automatic host federation, full provider sync, external writeback, or whole-fleet runtime readiness.

## Validation

Documentation-only validation passed: Prettier formatting for all 11 changed files, 55 relative repository/public MDX route links, five MDX frontmatter blocks, and `git diff --check` for the owned files. The first `pnpm exec prettier` attempt triggered the default runtime's dependency-install check and aborted because no TTY was available; no dependency change was accepted. Validation then used the already-installed Prettier CLI directly. No application tests or production probes were run for these prose changes. Source edits do not publish the docs site.
