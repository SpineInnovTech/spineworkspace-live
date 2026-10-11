# Role-first Workbench entry and profile settings

Date: 2026-10-11. Base: `dev@9c10e703f2ad3c0618320c3b002961afedfdabdb`.

## Resulting behavior

Gateway resolves the signed principal and active durable tenant membership. First login may synchronize a missing membership only for an IdP-verified selected tenant, then rereads durable authority. Existing roles, profiles, and inactive membership status are preserved; email and browser tenant hints cannot transfer authority. Legacy row IDs cannot override an explicit different principal, including during concurrent profile updates. A missing work profile sends the user to role selection before discovery or Workbench entry. Organization/personal-workspace context and industry are descriptive membership metadata; entering a name never joins another tenant. The role registry derives the projection and narrows domains within membership grants, retaining Personal Work. Membership role and administrator permissions are never granted by the work-role picker. All fourteen registered work roles resolve to existing home views.

Profile controls in the sidebar and header use canonical identity. My Settings has searchable Personal/Organization sections, actual membership details, a role-change link, supported connection navigation, shortcuts, and persistent System/Light/Dark appearance. Logout clears current-host session cookies, awaits Descope SDK logout, clears identity/projection caches, and performs document navigation; failures remain visible for retry. Administration requires an active owner/admin membership at the server boundary. Vendor labels, fake usage/audit/policy rows, and invented organization members are not used as product evidence. Existing administration navigation tabs and all architecture components are preserved.

Host discovery remains optional after profile save. Pending reports and outages do not block role workspace entry. Registered-but-unreported hosts remain unknown. Malformed upstream discovery is unavailable rather than a successful empty report. Omitted tool counts remain unknown; only actual reported counts produce resource summaries. Connector denial/outage/loading is distinct from a verified empty list. Shared workspace destinations and same-role view paths survive onboarding; another role's hint and browser-normalized dot traversal do not override the chosen role.

## Verification boundary

Gateway full suite on Node 22.23.3: 664 passing, five existing pending, zero failures across 81 files. Focused first-login/profile/sync/entry/authority checks: 56 passing. Gateway typecheck and scoped runtime/sync lint pass. Role/path and discovery regression tests were observed failing before fixes and passing afterward. Preservation audit: baseline 118, present 118, drift 0; this audit proves component presence, not runtime wiring. Native build mapping check passes for eight Workers, without checking live Git connections. Gateway TEST dry-run bundles successfully but reports existing missing TEST service bindings; no deployment guard was bypassed.

Full web suite: 1,679 passing, zero failures. Whole-web, Gateway, and shared workbench-config typechecks pass. Changed web UI/API and Gateway sync/helper/new authority-test lint checks pass; full-file Gateway auth lint retains 25 pre-existing explicit-any errors, and the two existing universal-entry test files retain 21. The final Cloudflare TEST OpenNext build completed and wrote `.open-next/worker.js`. Built-app Chromium smoke passed five scenarios: anonymous sign-in redirect; required role save and scoped entry; profile/menu, searched membership and persisted appearance; mobile layout without horizontal overflow; and current-host cookie cleanup plus mocked SDK logout. The local fixture used a randomly generated tenant and no provider records. Its outcome is saved in [profile-role-built-ui-smoke.json](profile-role-built-ui-smoke.json). Local fixtures cannot establish real Descope, tenant, provider, ingestion, or execution outcomes.

## Live acceptance remains blocked

The user confirms no authenticated Descope TEST browser session or original Grok October 11 Gmail/Calendar session is available to Codex. The configured One Auth login is `https://app.spineworkspace.com/login`; its existence and the Cloudflare token/bindings do not authenticate a user. Original source envelopes for Gmail `1a1296adbf253ae0` and Calendar `us41t28tnjnes1v5hseqvqmg7o` must come from the owning Grok host. Replay pointers remain intact. No direct entity inserts, deletion of replay pointers, synthetic provider records, or replacement proof messages were used.

| Journey gate | Current evidence | Live outcome |
| --- | --- | --- |
| Public marketing/contextual auth entry | Existing pages and entry contracts; PR19 updates the specification | Live auth handoff unverified |
| Descope social/SSO/AI-host identity | Source and unit contracts | Blocked: no authenticated session; provider availability unverified |
| Dynamic tenant and role onboarding | Membership/profile persistence, principal isolation, role gates tested locally | Cloud tenant provision and returning-user login unverified |
| Host inventory and grants | Report contract and honest UI states | Original Grok session inaccessible; ChatGPT tool report not proven |
| Loader/Normalizer/canonical Fabric | Prior source/contracts and outbox repair | Original two records not recovered or read back |
| Workbench projection | Server identity and projection transport checks | No source-backed live projection proof |
| Twin/proposal/approval/execution | Preserved governed-hop integration tests | No live authorized action, provider readback, reconciliation, or continuity proof |
| Second tenant isolation | Local SQL/authorization tests | Live second-tenant proof remains unverified |
| Native TEST release | Local bundle/dry-run and build mappings | Exact-commit native cloud build/deploy unverified |

No production app deployment, main merge, DNS/hosting migration, or native build-account connection was changed. PR434 was already merged; this work belongs on a new feature PR into dev. PR439 remains the existing dev-to-main promotion and is not activated by these local checks.

The broader federation/wiring gap already has GitHub issue440. No Linear connector is callable in this environment, so no Linear issue update is claimed.

## Descope management binding follow-up

The user subsequently added `DESCOPE_MANAGEMENT_KEY` through Codex network secrets. The saved binding and runtime variable are present and scoped to `api.descope.com` and `app.descope.com`; no value was logged or copied. Read-only SDK requests for the configured project's user, projects, and flows returned HTTP 403 with an HTML Cloudflare “Attention Required” response. The public signing-key endpoint returned the same 403, so this is not evidence of an invalid management key or a missing test user. Project/provider configuration and user membership could not be read. No management sign-in, impersonation, password change, provider grant, or outbound message was performed. The authenticated Descope and original Grok session prerequisites remain open.

Sanitized HTTP evidence: [descope-management-access.json](descope-management-access.json). The environment draft preserves the existing secret binding and documents this access limitation.
