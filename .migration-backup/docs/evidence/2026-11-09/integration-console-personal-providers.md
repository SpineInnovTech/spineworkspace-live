# Provider-neutral Integration Console and personal connections

## Delivered behavior

The Platform Console now presents a full connector marketplace instead of opening with a HubSpot-only setup form. Browse tools supports search across names, descriptions, categories and supported records, combined category filtering, provider details and explicit setup readiness. My connections separates personal account authorization from governed connection references. Activity & permissions exposes sync/projection evidence and permission boundaries. Overview and onboarding link to the Console; separate business frontends retain their own destinations.

The authenticated marketplace request includes all 66 existing catalog definitions. A definition is not proof of a configured connection. Model providers and MCP surfaces remain separate management destinations. Personal Connect is enabled only for a confirmed OAuth configuration in the actual broker environment. Missing, ambiguous or unsupported configurations stay unavailable; the Console does not fall back to legacy workspace-shared OAuth.

## Authority and lifecycle

Gateway owns personal provider intents under the existing schema 031. Each intent belongs to the verified actor, tenant and workspace. Connector resolves actual Nango configuration and issues a short-lived Connect session tagged with the intent, authorization version, runtime environment and configuration fingerprint. Credentials stay in Nango. Fresh membership, configuration and intent checks surround broker I/O; stale or cross-user actions fail closed. Status verifies exact tags and rejects ambiguous accounts. Removing Spine access advances the owned intent version without deleting the broker account. Legacy intent-ID mutation routes reject generic provider intents.

Console mutations carry the displayed workspace scope. The BFF validates input and exposes only public account state or the transient Connect token. Personal account checks and removals independently refresh the list. Reconnection warns that starting a new authorization replaces the previous Spine authorization. Provider authorization is explicitly separate from import, canonical data, execution and verification readiness. Personal broker callbacks cannot silently enter the legacy tenant-shared webhook path.

HubSpot is one provider-specific case. The approved existing account is offered through an opaque server-owned reference, pinned to the exact verified actor and workspace. Adoption independently checks company permissions and provider identity without moving or retagging the connection. The existing broker grant remains unchanged; Spine permits only company operations, with a separate exact-company grant. Work authorization rechecks the owned Work projection and Govern repeats that check after awaited resolution. No other provider operations become available from the broader broker scopes.

## Local runtime evidence

The local Web and Console use Development identity and hosted test D1. Connector, Loader, Gateway, Marketplace Installation and Connector Sync run locally. The existing Nango Prod credential stays in process memory. Production Spine services, identity, DNS and deployments were untouched.

The actual Connector readiness read returned HTTP 200 and confirmed GitHub's configured personal OAuth path. HubSpot remains on its explicit company path; model/API-key integrations do not become generic OAuth candidates. Workers rejected the fetch redirect mode used by the initial implementation; broker calls now use manual redirects and reject non-success responses, so credentials are never forwarded to a redirect destination.

Hosted test D1 migrations 034 and 035 were additive and independently inspected after application. Schema 034 provides the entity projection required by the existing manual Work entry; schema 035 stores immutable broker references. No customer business records or synthetic identities were seeded. The user reported successful sign-in, and the test database independently contained a verified workspace with active owner membership. The approved source is scoped to that identity.

A direct Nango company read previously returned a valid record; no company identifiers or field values were retained in this artifact. That broker read is not proof of Console intake, canonical Work or live governed execution.

## Validation

- Full Gateway suite on Node 22.19: 1,246 passed, 5 skipped, 11 TODO; 111 test files passed.
- Focused owner tests cover authorization races, membership loss, scope/version mismatches, broker ambiguity, configuration changes, legacy-route denial and independent readback.
- Eight browser fixture groups passed against the actual rendered Console: provider-neutral browsing, filters/empty recovery, non-HubSpot dispatch, opaque existing-account selection, generic status/removal with version and scope, populated connection/activity views, mobile layout and stale-catalog rejection. No browser errors and zero live provider requests.
- Strict architecture validation passed.
- Full Console: 272 tests passed, including all nine actual local PostgreSQL lifecycle cases, plus 42 native Twin checks; zero skips. Console production build and typecheck passed after restoring a generated schema artifact interrupted by the broad root command.
- Gateway focused owner/HubSpot chain: 68 passed; Connector: 19 passed, including redirect rejection. Console scoped BFF/provider tests: 26 passed. Web auth/onboarding: 441 passed with two unchanged layout assertions failing; the affected auth-view suite passed all 20. Web, Gateway and Connector typechecks passed. Loader source checking passed with declaration generation disabled; its ordinary typecheck retains existing declaration-portability errors.
- Changed feature lint passed; touched legacy modules retain their independently compared existing diagnostics. Repository-wide lint remains blocked by the existing design-system missing react-hooks rule. Root typecheck stops at the untouched agent-registry missing Node process type. Existing Web layout tests disagree with the unchanged hero width. These baseline issues are separate from changed-source validation.

## Remaining acceptance

This increment is locally proven for the Console and authorization contracts. It is not full platform closure. A user must still complete provider consent in the browser before that account's live status can be verified. Generic OAuth does not imply generic data adapters or execution capabilities. Providers without configured OAuth require their supported setup path. MCP activation and remaining operational/mapping/policy management retain the existing gap ledger.

The real canonical company intake/Work journey remains in progress. Manual Work currently creates D1 entity projections and a generic canonical entity, while continuity requires an authoritative spine.work_records row. The existing typed Pipeline Work owner must persist the same Work ID before a real provider intake/readback/resumption proof can be claimed. Fixture tests do not replace that live acceptance. Provider business writes and intake remain closed in this local runtime pending that work and an exact approved company change.

## Rollout and rollback

The PR remains a draft, with no production promotion or publication. For nonproduction, bind the same private owner secret and runtime environment to Gateway/Connector, keep the broker key server-side, explicitly configure the Console handoff origin, and apply only the reviewed additive schemas to the named test database. A metadata-ready provider may offer OAuth; do not expose data execution merely from authorization status.

Rollback by reverting the source increment and stopping the local owner runtimes. Preserve additive tables and any audit/version history; do not drop data as a rollback shortcut. Disable or remove the local approved-source configuration if abandoning HubSpot adoption. Never delete, retag or rotate the existing Nango connection as part of UI rollback.

Trace: SPINE-AUTH → SPINE-UI → SPINE-ECO → SPINE-CAP → SPINE-GOV → SPINE-VERIFY.
