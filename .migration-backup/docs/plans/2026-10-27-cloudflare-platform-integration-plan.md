# Cloudflare platform integration — phased delivery

Date: 2026-10-27. Status: planned; source review completed, deployment not established.
Scope: the whole Spine platform. The nine supplied product references inform adapter
choices; they do not change Spine's ownership of context, authorization or execution.

## Delivery priorities

Develop all 13 canonical domain solutions together, including the additional doors
and aliases in the existing registry. No domain is designated as the proving
ground. The founder may select any of the 13 for end-to-end validation or YC
demonstrations; no first, final or preferred demo domain is fixed here.

The first release follows the [complete Magic UI marketing plan](2026-10-27-marketing-magic-ui-plan.md):
actual Workbench imagery, shared components, all domain pages, ordinary SaaS entry,
and rendered validation. The founder has authorized publication of the finished
changes. Product and onboarding copy should describe the actual service directly;
do not label a customer's workspace an example or turn signup into a guided demo.
Keep capture provenance in evidence; never represent sample metrics as live customer
results or an image as an interactive connected workspace.

## Boundaries retained

- Cloudflare supplies infrastructure behind Spine ports/adapters. Govern, Hermes,
  the Capability Plane and verified membership retain their existing responsibilities.
- Host-connected models take priority. models.dev describes inventory; AI SDK executes
  admitted supported routes. A provider key, catalog entry or Worker binding grants
  no execution authority. Workers AI/AI Gateway require a scoped policy for a named
  platform intelligence intent. Authorization failure cannot trigger provider fallback.
- Source systems retain their record authority; Fabric supplies governed context and
  projections. Search indexes, embeddings and agent memory are derivative stores.
- Approved organization memory remains governed `org_memory`. Personal, user, work,
  organization and host continuity scopes cannot silently merge or self-promote.
- Domain routing supplies entry context, not a grant of permissions. New organizations
  are provisioned once; existing organizations reuse verified membership and schema.
- TEST and production need distinct data/resource identities. All resource activation
  requires binding readback; source configuration alone is not deployment evidence.

These boundaries follow the [substrate canon](../canon/CLOUDFLARE_SUBSTRATE_AND_SPINE_RUNTIME.md),
[memory canon](../canonical/38-HOST-CONNECTED-WORKBENCH-AND-MEMORY-CANON.md), and
[E2E delivery doctrine](../canon/E2E-FIRST-DELIVERY-DOCTRINE.md).

## Phase sequence and completion gates

| Phase | Deliverable | Completion evidence |
| --- | --- | --- |
| 0 — Reconcile the release surface | Identify every entry, data, authority and publisher dependency actually reached by this release. Repair or keep unready optional paths unavailable. | Exact environment/binding inventory, reproducible builds, no reachable legacy authorization/model bypass. |
| 1 — Complete the product experience | Shared Magic UI marketing across every domain; normal signup/login; first host connection; useful initial data while full sync continues; Activation, Integration and Spine Network views. | All-domain route/auth/projection checks, desktop/mobile previews, accessibility and recovery checks. Actual persisted demo captures replace fabricated UI. |
| 2 — Publish and prove the core | One release owner, immutable source/artifacts, TEST validation, protected production promotion, all-domain readiness and founder-selected action/readback/returning-user acceptance. | Rendered public routes, real authenticated session, verified host action and independent readback, return-session continuity, release/rollback receipts. |
| 3 — Governed retrieval | Repair the existing Vectorize path; evaluate AI Search on an isolated approved corpus through the Knowledge owner. | Correct citations, tenant/source filtering before ranking, freshness, revocation/deletion, embedding compatibility, measured latency/cost. |
| 4 — Durable agents and memory | Complete existing agent lifecycle and memory governance; evaluate Pi and Agent Memory behind current ports only if they improve a measured need. | Authorized model/tool calls, durable retry/cancellation, no duplicate effects, consented retention and proven downstream deletion. |
| 5 — Collaboration | Reliable authorized data updates first; add Realtime audio/video only for a defined collaboration workflow. | Two-client updates, reconnect and revocation tests; participant/media permissions and recovery if meetings are adopted. |

Phases 3–5 are not prerequisites for the marketing release. Any existing path used
by phases 1–2 must nevertheless pass its authority and data-isolation checks before
publication. Do not delay the product journey to provision optional Cloudflare products.

## Nine services: purpose, owner and adoption decision

| Service | Spine owner and use | Delivery decision |
| --- | --- | --- |
| Browser Run / Browser Rendering | Workbench QA captures and later authorized browser capabilities behind the Capability Plane. | Phase 1 uses the existing browser runner and normal login. Add a Cloudflare capture adapter only when remote scheduling/scale warrants it; it must exercise the same application path. |
| Images | Marketing/media delivery of approved product screenshots and genuine app logos. | Optional phase 2 enhancement. Existing static assets can launch. Choose one asset model: Images-hosted assets, or private R2 originals with approved delivery variants. |
| Stream | Current product walkthroughs, captions, poster and accessible playback. | Optional phase 2 media enhancement after a real recording exists. Later authenticated videos require access-controlled delivery. Do not create a video feature merely because an API is available. |
| AI Crawl Control | Public marketing/docs crawler policy, owned by site operations. | Decide public crawler policy during phase 2; activate account controls if needed. Private app/API access remains authenticated independently of robots or crawler user agent. Monetized crawling is deferred. |
| Vectorize | Existing Knowledge `VectorIndex` adapter for governed semantic retrieval. | Phase 3 repair and benchmark. Isolate environment/index and embedding version; enforce tenant/source scope. |
| AI Search | Optional managed document retrieval behind Knowledge. | Phase 3 comparison against Vectorize. Choose an owner per corpus; no competing index authority or automatic generated answers bypassing model admission. |
| Agents SDK / Pi | Existing agent runtime provides durable sessions; Pi is a candidate model/tool loop. | Phase 4: repair existing admission/lifecycle first. Pi remains an optional adapter evaluation, not a replacement for Govern/Hermes. |
| Agent Memory | Optional episodic recall provider behind `packages/memory/src/provider.ts`. | Phase 4 isolated pilot, subject to access: supplied reference says private beta. No automatic Supermemory migration or second organizational-memory authority. |
| Realtime | Product collaboration transport, owned by Workflow/Workbench/Identity. | Phase 5 after actual event delivery works. Existing DO/SSE mechanisms serve data updates; RealtimeKit/SFU/TURN require a separate audio/video need. |

## Phase 0: concrete source findings and repair queue

The following are source findings at `03d36039d` plus the existing local marketing
draft. They do not establish whether a vulnerable path is deployed or reachable.

| ID | Finding | Required repair and proof |
| --- | --- | --- |
| CF-01 | OpenNext resolves shared dependencies outside this worktree; TEST frontend Workers were absent in the prior inventory. | Isolate pinned dependencies; build both applications. Define a first-publication path that preserves current route ownership and does not invent a previous Worker version. |
| CF-02 | Existing capture helper injects QA projections; demo seed helper names a retired TEST D1 target. | Correct the seed/provisioning helper, use normal Descope membership/session flow, and capture persisted isolated demo projections. No auth bypass or request-intercepted launch imagery. |
| CF-03 | Legacy Twin inference treats server keys as host connections, chooses fixed models and falls through providers. | Route every reachable caller through current admitted model resolution and real host consumer. Test denial, expiry, consent withdrawal and no silent fallback. |
| CF-04 | Twin Orchestrator TEST D1/vector configuration shares production identifiers; legacy runtime identity validation is incomplete. | Reconcile exact TEST bindings. Validate issuer/audience/expiry and bind route user/workspace to verified membership before runtime exposure. |
| CF-05 | Knowledge declares `AI_SEARCH` as Vectorize but calls a managed-search interface; embedding code pads dimensions and synthesizes zero vectors. | Separate typed adapters; admit embedding routes; reject invalid vectors; version indexes by model/dimension. Reindex only approved source material with replay receipts. |
| CF-06 | Twin/Knowledge search route and response contracts differ; vector ranking lacks tenant filtering. | Align contracts and enforce tenant/scope before ranking, then revalidate source access and approval before returning content. |
| CF-07 | Evolutionary memory uses global topic IDs; conflict updates can cross tenants or change approved content without reapproval, then index staged text. | Tenant-scoped identity and revision handling, staging on changed content, approval-only indexing and replayable deletion/index events. |
| CF-08 | Twin's direct Supermemory exchange export lacks consent/retention enforcement; session deletion leaves downstream copies. | Centralize lifecycle through Continuity/MemoryProvider, collision-resistant scope keys, minimization, explicit consent and durable deletion propagation. |
| CF-09 | Store runtime expects `R2_BUCKET`; its config only has a commented `FILES` binding. | Reconcile the actual ObjectStore binding before using this service for media uploads. Separate private evidence and approved public assets. |
| CF-10 | Canvas/Gateway streams send initialization/heartbeats without a complete write-event feed. | Connect real change events to authorized projections; prove reconnect, invalidation, tenant isolation and access revocation. |
| CF-11 | Operations docs declare Workers Builds cutover; CircleCI release paths also exist. Neither reviewed production path currently covers marketing correctly. | Establish one publisher per environment/application, reconcile configuration/docs, and preserve protected production promotion, receipts and exact-version recovery. |

Repair only the dependencies reached by the current release first. Keep optional
unready endpoints unavailable rather than enabling them with weaker authorization.
The earlier vault-access and TEST Hyperdrive blockers are already resolved; do not
repeat credential setup. Migration 107 remains a separately unapplied live change.

Source anchors:

- [Capture runner](../../scripts/capture-workbench-library.mjs),
  [TEST demo target](../../scripts/uat/test-lane-d1.ts),
  [capture inventory](../../apps/marketing/lib/demo-capture-manifest.ts).
- [Legacy model routing](../../services/iw-agent-runtime/src/ecosystem/ai-gateway.ts),
  [admitted resolver](../../packages/model-gateway/src/connected-model-routes.ts),
  [runtime identity](../../services/iw-agent-runtime/src/index.ts),
  [Orchestrator bindings](../../services/twin-orchestrator/wrangler.toml).
- [Knowledge bindings](../../services/knowledge/wrangler.toml),
  [embedding factory](../../services/knowledge/src/index.ts),
  [retrieval](../../services/knowledge/src/search/service.ts),
  [Twin search client](../../services/iw-agent-runtime/src/ecosystem/ai-search.ts).
- [Lineage writes](../../services/intelligence/src/memory/evolutionary-memory.ts),
  [direct episodic export](../../services/iw-agent-runtime/src/ecosystem/supermemory.ts),
  [Continuity lifecycle](../../services/continuity/src/index.ts).
- [Store runtime](../../services/store/src/index.ts),
  [Store config](../../services/store/wrangler.toml),
  [Workflow streams](../../services/workflow/src/stream-gateway.ts),
  [Canvas stream](../../apps/web/app/api/canvas/stream/route.ts).
- [Frontend publisher](../../scripts/circleci/publish-frontend.mjs),
  [production executor](../../scripts/release/circleci-production.sh),
  [operations guide](../operations/cloudflare-platform-strategy.md).

## Product and data acceptance contract

For every domain, preserve subdomain context across sign-in, signup, callback,
organization selection and workspace entry. A domain-specific change must not alter
another domain's views. Shared component changes require all-domain regression checks.
Cross-department views remain a later, explicitly authorized projection feature.

Onboarding uses the actual organization name and normal product language. Reuse an
existing host connection when authorized; otherwise present one clear connection
step. Prioritized initial data should make the workspace useful while full sync
continues. Loading, retry and returning-session states must preserve user work;
connection status and progress come from actual receipts, never timed animation.

The Activation Manager, Integration Manager and Spine Network graph expose useful
state, concise actions and authentic product logos. End-to-end acceptance in any founder-selected domain
covers signup/login → verified org → authorized host → useful workspace → proposal
→ approval → execution → independent readback → returning-user continuity.

Fresh media receipts contain application revision, environment, canonical route,
isolated demo provenance, viewport, timestamp, dimensions and content hash. Retain
internal provenance without placing an “example workspace” badge on normal onboarding.
Never publish private customer data, fabricated screenshots or unearned outcome claims.

Each optional adapter has its own kill switch, quota/cost budget, failure behavior,
retention/deletion policy and rollback. Test tenant denial and revoked consent before
using it with real data. Search and memory failures must not turn a failed action
into an apparent success or delete canonical context.

## References and continuity checkpoint

Supplied references: [AI Search](https://developers.cloudflare.com/ai-search/),
[Agents](https://developers.cloudflare.com/agents/),
[Agent Memory](https://developers.cloudflare.com/agent-memory/),
[Vectorize](https://developers.cloudflare.com/vectorize/),
[AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/),
[Browser Run](https://developers.cloudflare.com/browser-run/),
[Images](https://developers.cloudflare.com/images/),
[Realtime](https://developers.cloudflare.com/realtime/),
[Stream](https://developers.cloudflare.com/stream/).
Recheck current APIs, availability and pricing before implementing an adapter.

Existing completed work and limits: [TEST delivery evidence](../evidence/2026-10-27/test-data-delivery-and-frontend-release.md)
and [model admission evidence](../evidence/2026-10-27/admitted-host-and-cloudflare-model-routing.md).
This document records planning/source review, not a new provision, migration, model
call or deployment. Next execution is the all-domain marketing/onboarding release;
optional platform integrations follow the gates above.
