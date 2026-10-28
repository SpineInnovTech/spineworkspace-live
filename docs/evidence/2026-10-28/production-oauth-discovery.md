# Production OAuth publication and discovery

Date: 2026-10-28. Status: **Demonstrated** for MCP publication and public health;
**Proven locally** for the Gateway discovery correction. Full user acceptance
remains **Blocked**. Production is the release target; no TEST fleet is required.

## Published MCP artifact

PR #691 passed CircleCI on `1304dd0cf5d610fb59305e81827851f0e6c20a52`
and merged into dev as `e1fbd00d85a141ee5667af6afb45dc58b12d7ac4`.
The merged tree exactly matched the tested tree and the checkout was clean.
The existing explicitly authorized local production executor published only
`spineworkspace-mcp-connector` at 04:19 UTC, without synthesizing a CI identity.
The CircleCI API remained unreachable from this shell; GitHub supplied the
actual successful CI status. This was a bounded service release, not a fleet
release or promotion of main.

- Previous version: `137308f9-26ae-4b26-a6f3-cfac8717221d`.
- Published version: `d4b468cf-0da8-4f40-a0e1-a37a3f6b5d21`, independently
  read back as the sole active 100% version.
- Existing resource and secret binding identities were preserved. The three
  OAuth tables were checked before publication; no schema or credential changed.
- Fresh HTTPS health returned `ok`, environment `prod` and all 29 tools.
  Unauthenticated `/mcp` returned a Bearer-required denial. Resource discovery
  advertises the canonical MCP resource and single auth origin.

Receipt, redacted deploy log and CI/merge proof:
`/workspace/artifacts/production-readiness/production-mcp-rollout/`.
Rollback uses the exact previous version, retaining the additive OAuth tables
and any identity state. Strict SSL and all domain routes are unchanged.

## Public discovery defect

Fresh HTTPS readback of `auth.spineworkspace.com` returned authorization-server
metadata without `code_challenge_methods_supported`. The real MCP authorization
handler advertises and enforces S256; the public Gateway maintained a separate
metadata object that omitted it. A host client discovering only the public
issuer could reject authorization before reaching the supported PKCE flow.

Gateway now advertises S256 on both OAuth and OpenID discovery aliases. Tests
compare the real Gateway and MCP metadata handlers in both configured lanes,
including PKCE, scopes, grants and client-authentication methods. Those lanes
are local fixtures, not remote TEST requirements. The focused five-suite run
passes 57 tests with zero skips. Gateway type checking, all 31 architecture
rules and its actual production release dry-run pass without Wrangler warnings.
Production publication of this correction is still pending at this source commit.

## Entry evidence and remaining acceptance

Both frontend production builds/dry-runs pass. All 40 Marketing browser checks
pass against the local production build, including all-domain entry, responsive
layouts, keyboard access and automated accessibility. These are not live login.
Visual inspection of the actual production login screenshots confirms phone
and Google controls on desktop and mobile; the earlier accessibility snapshot
omitted the embedded controls and must not be interpreted as a blank login UI.
The displayed branding remains the older production generation.

Private assertions on Gateway/Govern/Knowledge, frontend domain route handoff,
remaining storage/schema contracts, real Descope signup and ChatGPT consent,
provider execution/readback and returning-user continuity still need proof.
No authenticated customer action or provider outcome is claimed by this release.
All 13 domains remain in scope; none is selected as a fixed proving ground.
