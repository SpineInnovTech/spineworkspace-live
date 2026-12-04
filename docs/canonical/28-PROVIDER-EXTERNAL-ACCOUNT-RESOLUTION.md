# 28 — Provider & External-Account Resolution

**Status:** Frozen canon — 2026-09-20
**Scope:** How discovered connections resolve into the canonical
`Provider → External Account → Connection Route` graph. Customer Zero P1.

## The invariant

> **Deduplicate the business identity, never blindly deduplicate the
> physical connection.**

224 discovered connections do not become fewer physical configurations.
They become a more accurate logical graph:

```text
Organization
   │
   └── Provider
         │
         └── External Account
               │
               ├── Connection Route A   (claude-code / MCP)
               ├── Connection Route B   (devin / native)
               └── Connection Route C   (opencode / CLI)
```

One ecosystem account, many routes. Routes are never merged.

## Canonical objects

```ts
Provider           { id, canonical_key, name, category }
ExternalAccount    { id, provider_id, external_id?, account_type,
                     display_name?, fingerprint, resolution_confidence,
                     metadata }
Connection         { id, tenant_id, provider_id, external_account_id?,
                     host_id, access_surface, native_connection_id?,
                     endpoint?, auth_binding_id?, state, health,
                     discovered_at, verified_at }
AuthBinding        { id, owner_type, owner_id, auth_type,
                     secret_ref?, vault_provider?, external_principal?,
                     state }                    // metadata only
CapabilityRoute    { id, connection_id, capability_id, state, priority? }
```

## Declarative provider registry

`config/providers/provider-registry.json` is the normalization authority —
aliases collapse `github` / `github-mcp` / `github.com` / `gh` /
`api.githubcopilot.com` to one `provider:github`. Declared, not programmed:
new providers and aliases are data. `accountResolvers` name the evidence
extractors a provider supports; `fingerprintTemplates` produce
provider-owned stable ids (`github:org:{org}`, `slack:workspace:{team_id}`,
`stripe:account:{acct_id}`). `knownAccounts` are human-verified seeds only.

## Resolution order — strongest evidence wins

```text
1. Provider-native immutable account ID
2. Provider-native organization/workspace ID
3. Authenticated principal (observed login)
4. Tenant/workspace domain or claim
5. Account email
6. Connection metadata
7. Secret-reference correlation   — evidence only, never proof
8. Config hints                   — weakest
```

`same secret_ref` never means `same external account`. It is evidence only.

## Confidence-based resolution

Every resolution carries `resolution_confidence` + `evidence[]`. Below the
binding threshold (0.6) an account stays **unresolved** — low-confidence
identities are never merged. Ambiguity produces candidates, not guesses.

## Staged resolution

```text
PASS 1  existing snapshot metadata only           ← implemented
PASS 2  host/config/account metadata              ← implemented
PASS 3  non-destructive provider identity probes  ← implemented (--probe)
PASS 4  human review for ambiguous identities     ← report feeds review
```

PASS 3 is declared per provider in `identityProbe` (identity-only endpoints —
e.g. `GET /user` + `GET /user/orgs`). Credentials resolve in memory from the
owning host's store (oauth record or env ref) and are never persisted or
printed. This proves SpineWorkspace can identify the account behind an
existing connection **without taking ownership of it**. When a host cannot
expose a safe probe, `human_verified` seeds remain the fallback — recording
who verified, when, and the evidence source.

## Dedup classes

Every route ends in exactly one class:

```text
SAME_ACCOUNT_ALT_ROUTE          same account, different host/surface — keep all
SAME_ACCOUNT_DUPLICATE_ROUTE    same host+surface+endpoint — flag for review
DIFFERENT_ACCOUNT               sibling routes reach a different account
SAME_PROVIDER_ACCOUNT_UNKNOWN   candidates exist, cannot bind per-route
UNKNOWN_ACCOUNT                 no account evidence at all
UNKNOWN_PROVIDER                provider not in registry
STALE_CONNECTION / SUPERSEDED_ROUTE / BROKEN_CONNECTION
SINGLE_ROUTE
```

## Route fingerprints

```text
route_id = sha256(tenant | provider | external_account | host |
                  access_surface | server_id | endpoint)
```

No secret material participates in any fingerprint.

## Customer Zero result (2026-09-20, PASS 1–3 on github)

```text
385 connection routes · 52 providers (52 declared) · 8 external accounts

UNKNOWN_ACCOUNT                  317   no evidence yet — probe surface grows
SAME_ACCOUNT_ALT_ROUTE            56   vercel/infisical/descope + verified github
SAME_PROVIDER_ACCOUNT_UNKNOWN      6   other hosts' github (candidates held)
SAME_ACCOUNT_DUPLICATE_ROUTE       4   cursor+codex iw-spine × iw-mcppool-http
SINGLE_ROUTE                       2
```

GitHub, resolved for real:

```text
GitHub
├── github:user:174088690 (NirmalPrinceJ) — provider_probe, confidence 1.0
│   ├── devin / MCP        (oauth record → GET /user verified)
│   └── gh-cli / native    (authenticated_login)
├── github:user:nirmal-it90 — authenticated_login (second account, preserved)
└── unresolved — 6 host MCP routes (own cred stores, not Devin's oauth dir)
```

The probe verified that **Devin's GitHub OAuth is the personal account
(`NirmalPrinceJ`)** — distinct from the work account and from the
`spineworkspace` org the naive assumption would have made. The two real
accounts stay separate; unprobed routes keep candidates rather than guesses.

## Technical debt

```text
technical_debt: LOCAL_UNVERSIONED_HOST_ORCHESTRATION
  ~/.local/share/devin/bin/mcp-connection-sync.py is machine-local and
  unversioned; it is now the canonical per-host projection writer for
  Customer Zero. Acceptable during discovery; must become an
  SpineWorkspace-managed HostBridge configuration or a versioned
  host-bootstrap asset before the model ships beyond Customer Zero.
```

## Tooling

```bash
node scripts/inventory/discover-host-estate.mjs --snapshot     # scan → continuity-graph.json
node scripts/resolve-external-accounts.mjs --write   # resolve → ecosystem-graph.json
```
