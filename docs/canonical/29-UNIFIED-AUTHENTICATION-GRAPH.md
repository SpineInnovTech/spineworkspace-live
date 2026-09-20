# 29 — Unified Authentication Graph

**Status:** Frozen canon — 2026-09-20
**Scope:** The single authentication plane for IntegrateWise. Supersedes any
reading of "One Auth" as one credential for every provider.

## The canonical rule

> **One declared IdP is the single authentication and identity authority for
> an IntegrateWise deployment — Descope for Customer Zero; the model is
> IdP-pluggable (config/auth/idp-registry.json). Every human, host and
> session resolves through that authority to a canonical tenant principal.
> External systems retain their native authentication, but every provider
> credential or existing provider connection is represented as an
> AuthBinding attached to that same principal. IntegrateWise therefore has
> one unified authentication plane without taking ownership of external
> provider credentials.**

Supported authorities (declared, not programmed — `config/auth/idp-registry.json`):

```text
descope (Customer Zero authority)
okta          — enterprise keystone; app_assignments discovery
auth0 · clerk · stack-auth · neon-auth
generic-oidc — Entra ID, Google Workspace, Ping, JumpCloud, OneLogin, …
generic-saml — assertion claims carry entitlements
```

## The enterprise insight — the IdP is a discovery surface

An enterprise user authorized through Okta/SSO for 100–200 applications
carries the estate map *in the identity layer*. One login + one
app-assignment probe yields `sso_authorized` AuthBindings for every entitled
app — before a single host-config scan runs. Host scans then attach physical
routes to bindings that already exist; provider probes upgrade them to
verified ExternalAccounts; MCP/connectivity makes them executable. **SSO
reveals the authorized estate; connectivity activates it.**

```text
sso_authorized → observed → verified → (expired → re-auth → same principal)
```

## Two authentication levels — never collapsed

**Level 1 — IntegrateWise authentication (unified, Descope)**

```text
Who are you?  Which tenant?  Which role?  Which host?
Which session?  Which Work?  What are you allowed to do?
```

**Level 2 — Provider authentication (native, stays with the provider)**

```text
GitHub OAuth · Salesforce OAuth · Google OAuth · Vercel token · Neon token · …
```

GitHub expects GitHub OAuth. Salesforce expects Salesforce OAuth. A
`DESCOPE_TOKEN` cannot authenticate against them — providers trust their own
systems. Descope replaces the fragmented identity/control layer *around*
them, not the credentials themselves.

## The graph

```text
                        DESCOPE
                    AUTHORITY ROOT
                         │
                  Tenant + Principal
                         │
          ┌──────────────┼──────────────┐
          │              │              │
     AuthIdentity   HostIdentity    Organization
          │              │              │
          └──────────────┼──────────────┘
                         │
                    AuthBinding
                         │
             ┌───────────┼───────────┐
             │           │           │
           GitHub     Salesforce   Vercel
             │           │           │
       provider auth provider auth provider auth
             │           │           │
             └───────────┼───────────┘
                         │
                Connected Ecosystem
```

## Canonical objects

```ts
UserPrincipal {               // Descope user — survives any login change
  id                          // usr_nirmal
  tenant_id
  primary_identity            // e.g. github:NirmalPrinceJ — replaceable
  linked_identities[]         // google / microsoft / …
}

HostPrincipal {               // Descope access-key principal (canon 26)
  id                          // host_devin, host_claude, …
  tenant_id
  host_type
  installation_id
}

AuthBinding {                 // joins principal+host to an external account
  id                          // ab_…
  tenant_id
  principal_id                // UserPrincipal
  host_id                     // HostPrincipal
  provider                    // github
  external_account_id         // github:user:174088690 (canon 28 fingerprint)
  auth_type                   // oauth | token | access-key | brokered
  credential_owner            // which host owns the provider credential
  secret_ref                  // reference only — never the value
  vault_provider              // infisical/iw-providers
  status                      // verified | observed | expired | unresolved
}
```

## The execution context

```json
{
  "tenant": "iw-customer-zero",
  "principal": "usr_nirmal",
  "host": "host_devin",
  "provider": "github",
  "external_account": "github:user:174088690",
  "work": "work_123"
}
```

This — not a bare bearer token — is what an authenticated execution resolves
to. Every audit event carries this envelope (canon 26 §audit).

## The one-auth experience

```text
Login to SpineWorkspace
        ↓
Descope authenticates
        ↓
iw-customer-zero established
        ↓
UserPrincipal resolved
        ↓
Existing provider AuthBindings discovered
        ↓
GitHub · Salesforce · HubSpot · Vercel · Neon · …
        ↓
all appear under the same principal
```

If a provider connection exists and is valid → reuse it. If expired → the
provider re-auths → the new AuthBinding attaches to the **same**
UserPrincipal. Identity survives credential churn — `usr_nirmal` does not
change if GitHub disappears or the primary login switches.

## Where this lands in Customer Zero

- **HostPrincipals** — provisioned: `DESCOPE_HOST_KEY_*` × 8 (canon 26)
- **UserPrincipal** — founder identity in Descope, `iw-customer-zero` tenant
- **AuthBindings** — emitted by `resolve-external-accounts.mjs` onto every
  connection route: verified bindings carry `provider_probe` evidence and
  `external_account_id` fingerprints; unprobed routes stay `observed`
  until PASS-3 probes or human-verified seeds resolve them (canon 28)
