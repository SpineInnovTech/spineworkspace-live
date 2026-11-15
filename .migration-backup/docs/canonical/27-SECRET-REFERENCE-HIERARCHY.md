# 27 — Secret Reference Hierarchy

**Status:** Frozen canon — 2026-09-20
**Scope:** Where secret material lives, who resolves it, and what any
configuration surface may contain.

## The canonical rule

> **Infisical owns secret material. Spine owns secret references,
> identity, provenance, policy and connection metadata. Hosts retain
> their existing provider relationships. Secrets are resolved only at
> the execution boundary that needs them.**

## The four classes — frozen

| Class | Example | Where the value lives |
|---|---|---|
| Bootstrap secret | `INFISICAL_TOKEN` | OS secure storage / workload identity |
| Host identity | `DESCOPE_HOST_KEY_DEVIN` | Infisical |
| Provider credential | `ZAI_API_KEY`, `VERCEL_TOKEN` | Infisical or provider-owning host |
| Config reference | `${env:ZAI_API_KEY}` | Repo/config — reference only |

Tracked configuration may contain `${env:...}`, `${input:...}`,
`env:...`, `secretRef(...)`, `vault://...`, `${{ secrets.X }}` —
**never a resolved value.**

## Host identity ≠ provider credential

These concepts must never collapse:

```text
DESCOPE_HOST_KEY_CODEX   → identifies Codex TO SpineWorkspace
ZAI_API_KEY              → authenticates against ZAI
VERCEL_TOKEN             → authenticates against Vercel
```

The graph records reference + ownership, never the value:

```text
Connection
├─ provider            e.g. vercel
├─ external_account    e.g. integratewi
├─ host
├─ access_surface
├─ auth_owner          e.g. codex / local-broker
├─ auth_type
├─ secret_ref          e.g. VERCEL_TOKEN
├─ vault_provider      e.g. infisical/iw-providers
└─ health
```

## Secret resolution topology

```text
                 Infisical
              canonical store
                    │
          bootstrap credential
                    │
        ┌───────────┴────────────┐
        │                        │
   Host process             Host broker
   (shell-native)           (GUI/local)
        │                        │
   mcp-env.sh --host         iw-mcppool /
   scoped hydration          HostBridge
        │                        │
   resolve ONLY the          resolve secret
   refs the process          JIT from Infisical
   declares                  based on host id
        │                        │
        ▼                        ▼
 Claude Code/OpenCode      Claude Desktop
 Cursor/etc.               Windsurf/Codex
```

### Shell-native hosts — scoped hydration

`source scripts/mcp-env.sh --host <id>` resolves only the
`requiredSecretRefs` declared for that host in
`config/hosts/host-adapters.json`. Full-vault export is a deprecated
compat path, not the model.

### GUI/local hosts — brokered identity

GUI configs contain **no credential material — not even references**.
They carry a non-secret identity claim only:

```json
{ "url": "http://127.0.0.1:3456/mcp",
  "headers": { "X-IW-Host": "windsurf" } }
```

`iw-mcppool` maps `X-IW-Host` → `DESCOPE_HOST_KEY_<HOST>`, resolves it
JIT from Infisical (short-lived in-process cache), and forwards it
upstream. The gateway sees the originating host's principal; the GUI
session never holds a credential.

Forbidden:
- exporting `DESCOPE_HOST_KEY_*` into the global launch environment
- copying host keys between hosts
- persisting resolved values anywhere

## The validator invariant (CI)

Tracked config scan rejects secret VALUES across `.mcp.json`,
`config/**`, host adapters, workflows, agent configs, wrangler configs,
scripts, launchd templates, fixtures, and generated snapshots:

```text
Bearer <literal>          api_key=<literal>        token=<literal>
secret=<literal>          x-api-key=<literal>      access_token=<literal>
client_secret=<literal>   private_key=<literal>    known provider shapes
```

Allowlisted: every sanctioned reference form and placeholder.

## Deduplication consequence

The deduplicator can reason over:

```text
same provider + same external_account + same canonical secret_ref
   → one logical connection, N host routes
```

without ever seeing credential material.

## Customer Zero state (verified 2026-09-20)

- 0 literal bearer values across all host configs
- 0 secret values across all tracked repo configs (validator check 8)
- 8 host identity keys in Infisical; GUI hosts brokered via `X-IW-Host`
- `mcp-env.sh --host` scoped hydration live
- Dead `VERCEL_TOKEN` literal discovered and replaced (vault value
  verified valid)
- `JWT_SECRET` literals removed from `iw-agent-runtime` wrangler
