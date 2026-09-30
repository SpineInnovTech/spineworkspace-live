# 29 — Unified Authentication Graph

**Status:** Frozen canon — 2026-09-20 (corrected same-day: authority SET,
separated dimensions, credential-keyed bindings)
**Scope:** The single authentication plane for SpineWorkspace. Supersedes any
reading of "One Auth" as one credential for every provider.

## The canonical rule

> **SpineWorkspace supports an Identity Authority Set per tenant. Identity
> providers establish principals, groups, roles, and application
> entitlements. Host discovery establishes actual connections. Provider
> probes establish authenticated provider principals and external accounts.
> AuthBindings represent credential relationships, ConnectionRoutes
> represent executable paths, and Capabilities describe what those paths can
> do. Spine unifies these dimensions without conflating authorization,
> authentication, connectivity, or capability.**

## 1. Identity Authority Set — not "one IdP"

```text
Tenant
└── IdentityAuthority[]              (config/auth/idp-registry.json)
    ├── Okta                  ← primary_identity_authority (workforce)
    ├── Microsoft Entra ID    ← secondary / business unit
    ├── Auth0                 ← customer identities
    └── Google Workspace      ← additional federation
```

One authority may be marked `primary_identity_authority`; a tenant can hold
several. Customer Zero is simply `Descope [primary]`. The internal contract
is provider-neutral — adapters normalize every IdP into the same
`VerifiedIdentity` shape; the durable external key is `issuer + "|" +
subject` (never email — emails change, aliases exist, contractors return).

## 2. Dimensions are separate — never one status ladder

| Dimension | Object | Answers | Status enum |
|---|---|---|---|
| IDENTITY | UserPrincipal / HostPrincipal | who is this | resolved via authority set |
| ENTITLEMENT | ApplicationEntitlement | what SHOULD they access | `authorized \| revoked \| unknown` |
| CONNECTION | ConnectionRoute | what IS connected | `observed \| reachable \| broken \| expired` |
| AUTH | AuthBinding | which credential relationship | `verified \| expired \| invalid \| unknown` |
| CAPABILITY | Capability | what can it DO | discovered |

`sso_authorized` and `observed` and `verified` are different axes: Devin can
hold a verified GitHub OAuth route even if no IdP ever assigned GitHub.

## 3. AuthBinding cardinality — by credential ownership, not route count

```text
Vercel verified principal
        │
        └── AuthBinding (secret:VERCEL_TOKEN)
             ├── claude-code route
             ├── cursor route
             ├── windsurf route
             ├── opencode route
             └── claude-desktop route        → 1 binding, 5 routes

Devin GitHub OAuth (host-owned record)
        └── AuthBinding (oauth-or-config:devin:github)
             └── devin route                  → 1 binding, 1 route
```

Same vault secret_ref = the same stored credential = one binding. Per-host
OAuth records = one binding each. Customer Zero today: **366 bindings / 385
routes.**

## Canonical chain

```text
UserPrincipal
     │
     ├── ApplicationEntitlement[]   (IdP app assignments)
     ├── ProviderPrincipal[]        (probe-verified identities)
     └── AuthBinding[]              (credential relationships)
              └── ConnectionRoute[] (executable paths)
                       └── Capability[]
```

## 4. Three discovery surfaces + two verifiers

```text
                 ECOSYSTEM DISCOVERY
      ┌────────────────┼────────────────┐
      │                │                │
 IDENTITY PLANE    HOST PLANE      SPINE HISTORY
      │                │                │
 Okta/Entra/etc   Devin/Claude/…   previous bindings
 entitlements     actual routes    historical state
      │                │                │
      └────────────────┼────────────────┘
                       ↓
               RESOLUTION ENGINE  (+ provider probes + capability discovery)
                       ↓
                ECOSYSTEM GRAPH
```

- **IdP** — "what SHOULD this user be allowed to access?"
- **Host** — "what is actually connected here?"
- **Provider probe** — "who does this connection authenticate as?"
- **Capability discovery** — "what can it actually do?"
- **Spine** — "what has this user/system already done?"

## 5. Composed ecosystem states

```text
AUTHORIZED_AND_CONNECTED        AUTHORIZED_NOT_CONNECTED
CONNECTED_NOT_SSO_LISTED        AUTHORIZED_CONNECTION_EXPIRED
AUTHORIZED_ACCOUNT_UNRESOLVED   CONNECTED_ACCOUNT_VERIFIED
```

Example enterprise read: `Salesforce — SSO: authorized, connection: not
discovered` vs `GitHub — SSO: authorized, connection: devin OAuth,
principal: NirmalPrinceJ, auth: verified`. SpineWorkspace knows the user is
*entitled* to 150 apps and separately *proves* which are reachable — a
security-trust distinction, not a claim of access.

## 6. Five never-merged layers

| Layer | Authoritative source |
|---|---|
| Authentication ("who is signing in") | customer IdP / configured broker |
| Enterprise federation ("which enterprise owns this user") | enterprise IdP + org config |
| Provisioning ("should this user exist / which groups") | SCIM + lifecycle events |
| Product authorization ("what can they do in SpineWorkspace") | IW policies, memberships, grants |
| Connector delegation ("may they invoke this system with these scopes") | connection + consent + grant + runtime policy |

An IdP claim proves identity; it never auto-grants connector, agent, or MCP
write authority. Revocation propagates downstream: deprovisioned in Okta →
sessions invalidated → connector/agent/MCP access constrained → audit event.

## 7. The two authentication levels (unchanged)

**Level 1 — SpineWorkspace (unified):** tenant, principal, role, host,
session, Work, policy. **Level 2 — provider (native):** GitHub OAuth,
Salesforce OAuth, Vercel token… The unified plane binds Level-2
relationships to one Level-1 principal — without owning provider
credentials.

## Where this lands in Customer Zero

- **IdentityAuthority set** — `descope [primary]` (idp-registry)
- **HostPrincipals** — `DESCOPE_HOST_KEY_*` × 8 provisioned (canon 26)
- **AuthBindings** — `resolve-external-accounts.mjs` emits them deduplicated
  by credential key; `ecosystem-graph.json.auth_graph` carries
  `entitlements[]` (empty until an IdP probe runs), `auth_bindings[]`,
  per-route `route_status`, and composed `ecosystem_state` per account.
- **Not in V1:** Okta/Entra adapters, SCIM, app-assignment probes — declared
  in the registry, exercised post-V1 as the enterprise milestone.
