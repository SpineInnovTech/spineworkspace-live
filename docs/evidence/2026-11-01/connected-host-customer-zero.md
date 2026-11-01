# Connected-app records as the Customer Zero acceptance case

Date: 2026-11-01. Base: dev `89686d825e85bd7f5f7e745dd8d9af4ff1e87618`.
Status: **Proven locally**; production and actual ChatGPT acceptance pending.

## Goal and two paths

The founder's acceptance criterion is real data from an app connected in ChatGPT,
delivered to SpineWorkspace and visible after a reload in any usable workbench.
The launch still exposes Account Success and marks the other public solution pages
Coming soon. The proof does not depend on a particular department dashboard.

1. ChatGPT invokes an app available and authorized in the conversation, then
   submits the selected record through authenticated `store_in_spine`.
   Pipeline stages the content with source, actor and workspace provenance.
   The Approvals workbench reads that durable pending record.
2. A separately authorized provider connection can admit a Loader job. Extracted
   records enter the queue and normalizer before canonical writes and projections.

Connecting Spine to a host does not transfer that host's app credentials or
authorize Spine to enumerate or fetch every app. A verified host connection alone
is not an import. Host-delivered observations are not independently verified
provider records and do not automatically become canonical business entities.

## Implementation boundary

- Add the narrow `continuity:observe` permission to the existing 29-tool surface.
  It exposes only `store_in_spine`, whose dispatch rejects ordinary agent/twin
  memory proposals for observation-only grants. Provider identity, source record,
  resolved workspace and credential-shaped payload checks remain enforced.
- Dynamic registration admits this scope only when explicitly requested. Default
  clients remain read-only. Registration grants no access token; active membership,
  user consent, exact client/redirect/PKCE binding and refresh checks remain required.
  General writes, action preparation/execution, approvals, delegation and secrets
  are not granted by this new scope. Existing clients/tokens are not upgraded.
- Consent explains that records are received for review, not approved or applied.
  The Approvals workbench presents the reported app, source ID, host, read time,
  original fields and HTTPS evidence links. Unverified host labels say reported.
- Setup distinguishes host review records from selected-view canonical counts and
  links to the received records. No demo data, default provider credential, automatic
  promotion, tenant bypass or direct database ingestion is introduced.

## Live acceptance procedure

The initial bounded source is GitHub PR #747 in SpineInnovTech/spineworkspace-live.
Its existence/title/state were independently read through the available GitHub
connector in Codex. That read is preparation, **not ChatGPT delivery proof**.

1. Sign in to ChatGPT and SpineWorkspace as the consenting workspace member. Use
   the production MCP URL advertised by the connection drawer. The MCP client must
   request `continuity:observe` at registration and authorization, together with its
   read scopes. If the host cannot request it, stop and record that limitation;
   do not broaden an existing registry row or manufacture a token.
2. In ChatGPT, explicitly choose the GitHub app and Spine connection. Ask it to read
   PR #747, retain its URL, source identifier, current title/state and read time, and
   send those fields to Spine for review. Do not paste Codex's earlier result as a
   substitute for a real host app call.
3. Capture the actual app read and `store_in_spine` receipt. Expected submission:
   `source_plane=host`, `provider=github`, `provider_object_type=pull_request`,
   `provider_object_id=SpineInnovTech/spineworkspace-live#747`, a factual body,
   structured observation and the original GitHub URL in `evidence_refs`.
   A host label is reported provenance unless the server binds it independently.
4. Open `/workspace/approvals` in the same authenticated workspace. Match the title,
   source ID, exact returned fields and source URL. Reload and confirm the record
   persists. Capture the visible pending-review status and source link.
5. Repeat the exact same source submission and confirm queue retries do not create
   duplicate review candidates. A changed source record creates a new version.
6. If publication into shared knowledge is part of the demonstration, a different
   authorized reviewer must approve it. Verify approved content through the existing
   readback. Approval does not materialize a CRM account or prove background sync.

Do not mark the YC acceptance passed based on fixture tests, connection inventory,
HTTP health, an OAuth token, a queue receipt, or an illustration. Required evidence
is the actual ChatGPT source call plus matching persisted, visible workspace data.

## Local verification

- 404 MCP tests across 25 files, including real HTTP registration, member consent,
  code exchange, refresh and MCP dispatch. Observation consent does not grant other
  writes or approvals, and membership revocation denies subsequent delivery.
- 22 packaged-client tests. The tool catalog remains the existing 29 public tools.
- Seven durable-ingress integration tests use actual in-memory SQLite and service
  handlers. Both write and observation-only grants reach staged review; duplicate
  delivery, changed versions, tenant boundaries, failed persistence and independent
  reviewer readback retain their existing behavior. Identity remains a fixture.
- 864 required Web tests across 61 files, including received-record rendering,
  unsafe-link rejection and separate setup record counts. Web and MCP typechecks pass.
- 13 desktop/mobile/light/dark browser fixture checkpoints, including received
  source fields, original link and reload. No browser exceptions or measured
  overflow; changed source-record section accessibility checks pass. The screenshot
  explicitly identifies the payload as a browser fixture, not live ingestion.
- Strict architecture, deployment policy and evidence checks pass. Local checks use
  Node 22.23.3 and pnpm 10.4.1. Protected CI retains the pinned project toolchain.

The earlier registration test's exact scope-list expectation was updated for the
new optional permission; tests continue to deny all internal tools. No test was
weakened to permit general writes for an observation-only actor.

## Access and release state

The cloud browser runtime failed activation because its session credential was not
provisioned. The user subsequently authorized and completed a saved ChatGPT browser
profile. Browser inspection confirms GitHub is installed and the custom MCP plugin
form is available; Spine has not yet been added. This does not prove GitHub access
or a source read. The fresh Spine signup completed email verification and session
creation on the existing production build on November 1. No live host ingestion,
human approval or canonical import is claimed.

CI 452 passed for the earlier onboarding tree. CI 454 caught a real discovery
mismatch: Gateway's published scope list omitted the new observation permission.
The follow-up repair aligns Gateway discovery with the MCP implementation. The
same repair adds the missing private Web-to-Pipeline transport and protected
creation of the absent production receive/review tables. See
[production review path](./production-review-path.md). These changes require a
new integrated candidate gate before protected publication.

Trace: SPINE-CTX → SPINE-UI → SPINE-VERIFY → SPINE-OPS.
