# Access and Profiles — Who May Do What, Where

**Status:** OPERATIONAL MAP — downstream of `docs/canonical/`
**Answers:** _"Which profile is active, which environment is permitted, and
what may this actor touch?"_
**Related:** `docs/canonical/adr/` One Access / tenancy ADRs;
`scripts/customer-zero-gate.sh`, `scripts/customer-zero-live-proof.sh`;
`apps/web/public/docs/operations/CUSTOMER_ZERO_RELEASE_GATE.md`.

---

## The four access profiles

| Profile                     | Who                                                                      | Environment                          | May                                                                                                             | May not                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------ | ------------------------------------ | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Base / Platform Owner**   | SpineWorkspace platform operators                                         | local, development, test, production | Administer tenants, workspaces, capability/tool registries, connector lifecycle, observability, platform config | Bypass governance on customer data; grant themselves tenant content access without entitlement                            |
| **Development Environment** | Humans and coding agents building the platform (Devin, Cursor, MiMo, CI) | local, development, test             | Read canon + code, run checks, make bounded changes, produce evidence and checkpoints                           | Touch production data or credentials; deploy or release without the governed release path; claim completion without proof |
| **Customer Zero**           | Ordinary tenant on the Dynamic Tenant Binding Fabric (founder dogfood). Same membership, workspace, host, and capability path as every other tenant. | customer-zero environment (one tenant among many) | Full product loop inside its verified tenant boundary; governed capability use | Cross-tenant access; silent fallback when another tenant is active; unapproved external execution; raw credential handling |
| **External Customer**       | Any independently provisioned tenant                                     | production                           | Same product loop, scoped to verified membership, workspace, and entitlements                                   | Anything outside their plan/entitlement; tenant-specific code or deployment changes                                       |

Release validators exist for the `customer-zero` and `external` profiles
(Phase-1 inventory §4). `wrangler.customer-zero.toml`-style per-profile
config is the deployment expression of this matrix.

## One Access claims

Every actor — human or agent — enters through One Access (OneAuth). One
Access resolves:

- **identity** (who), **profile** (which of the four), **tenant**,
  **workspace**, **role**,
- **environment** (local | development | test | production),
- **purpose and authority** (what this session may do).

The output is trusted claims consumed downstream by the Gateway, Capability
Resolver, MCP Gateway/Pool, and Governance. No service re-derives identity;
no service trusts client-supplied role/tenant values.

## Environment rules for agents

1. Determine the active profile **before** proposing a change. If it cannot
   be determined, assume the narrowest (External Customer) and ask.
2. Development agents operate in local/development/test. Production access
   is never implied by code access.
3. Secrets and provider credentials are never read, logged, copied, or
   committed. Spine stores capability references, evidence, and health —
   not credentials.
4. Tenant scoping is mandatory on every query (architecture rule R20).
   A query without a tenant predicate is a defect.
5. Deployment status is reported separately from code status. "Committed"
   is not "deployed"; "deployed" is not "verified".

## Known gap

Per the Phase-1 inventory (2026-09-11), profile-aware release validation is
source-only: it does not query Cloudflare, and several binding/release risks
are uncovered. Treat any claim that a profile-scoped deployment "works" as
unverified unless runtime evidence exists under `docs/evidence/`.
