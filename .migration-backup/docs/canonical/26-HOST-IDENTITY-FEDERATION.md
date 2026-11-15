# 26 — Host Identity Federation & Discovery Constraints

**Status:** Frozen canon — 2026-09-19
**Scope:** Customer Zero P0 — host identity + discovery foundation.
**Supersedes:** informal "connect all tools to Descope" phrasing.

---

## 1. Terminology

The correct name is **Host Identity Federation through Descope**.

Not "all tools/agents connected to Descope" and not "one auth absorbs
everything": provider credentials do **not** move into the SpineWorkspace
authentication system. Descope federates *host installation identity* —
it answers "which installation of which host is calling SpineWorkspace" —
and nothing more.

---

## 2. Three identities — never collapse them

The runtime preserves three separate identities at all times:

```text
HUMAN IDENTITY
    user / team / role            (who is acting)
        │
        ▼
HOST IDENTITY
    host installation             (which environment carries the act)
    e.g. Devin installation,
         Claude installation
        │
        ▼
EXTERNAL ACCOUNT IDENTITY
    provider + account            (which external account is touched)
    e.g. GitHub: spineworkspace
         Apollo: workspace-X
         Google: account-Y
```

A real execution principal eventually resembles:

```json
{
  "tenant": "iw-customer-zero",
  "actor":            { "type": "user",  "id": "..." },
  "host":             { "type": "devin", "installation_id": "hostinst_..." },
  "external_account": { "provider": "github", "account_id": "github-org-spineworkspace" },
  "work_id":          "work_...",
  "capability":       "github.issue.create",
  "auth": {
    "host_auth":           "descope-access-key",
    "provider_auth_owner": "devin"
  }
}
```

Collapsing any of these loses provenance, deduplication power, and the
ability to say *which existing connection was reused*.

---

## 3. Host keys are identity credentials, not connections

`DESCOPE_HOST_KEY_*` credentials (Descope access keys per host
installation) are explicitly **permitted** under "preserve existing
connections / don't create new integrations" because they are
**SpineWorkspace ↔ Host identity credentials** — not new provider
connections.

```text
Devin
 ├── Descope host credential      → identifies Devin TO SpineWorkspace
 └── existing GitHub credential   → remains owned by Devin, untouched
```

No GitHub/Apollo/Slack/Salesforce connection is created, moved, or
re-pointed by host-key provisioning.

---

## 4. `iw-mcppool` is the immediate P0 gap

Current state:

```text
Claude Desktop ─┐
Windsurf ───────┼──→ iw-mcppool :3456 ──→ Spine Gateway
Codex ──────────┘
```

If `iw-mcppool` authenticates all three with one credential, Spine sees
`source = iw-mcppool` instead of `source = claude-desktop | windsurf |
codex` — **host provenance is broken**.

Required fix — **Option A (preferred): credential passthrough**

```text
host ──→ DESCOPE_HOST_KEY_<HOST> ──→ mcppool ──→ passthrough ──→ gateway
```

The host supplies its own key; mcppool forwards it without substitution.

**Option B (broker delegation)** — acceptable alternative:

```text
host ──→ mcppool authenticates host ──→ mcppool obtains signed
    host assertion ──→ gateway
    { broker, originating_host, host_installation, tenant }
```

In both cases **the gateway must retain originating-host provenance**.
A single shared broker credential is not acceptable.

---

## 5. Adapter registry ≠ host inventory

`config/hosts/host-adapters.json` must describe **how a host type can be
discovered** — never **which hosts the current user has**.

```text
HOST ADAPTER DEFINITION            DISCOVERED HOST INSTANCE
───────────────────────            ────────────────────────
type: claude-code                  id: hostinst_9283
probe: ...                         tenant: iw-customer-zero
extractors: ...                    user: ...
config_shapes: ...                 host_type: claude-code
known_locations: ...               machine: ...
auth_detection: ...                account: ...
capability_detection: ...          status: active
                                   last_seen: ...
```

Definitions live in configuration/code. Instances live in **Spine**.
That is "declared, not programmed" — and it must not regress into
ESTATE v2 (a config file listing the founder's machines).

## 5b. Same rule for Customer Zero identity

`CUSTOMER_ZERO_DOMAIN` / `CUSTOMER_ZERO_EMAILS` are **bootstrap
compatibility only** — never the canonical identification mechanism.
Authority flows:

```text
Descope → tenant = iw-customer-zero → Spine Organization
       → OrganizationMembership → User
```

Per-customer env vars (`CUSTOMER_X_EMAILS=`) would recreate a hard-coded
estate and are forbidden as the identification path.

---

## 6. Staging acceptance — discover, never reconnect

After deployment the first activity is a **discovery pass**, not new
integrations. Expected shape:

```text
iw-customer-zero
├── Hosts              (claude-code, claude-desktop, cursor, windsurf,
│                       opencode, codex, devin, zed)
├── Host Accounts
├── MCPs / Plugins / Skills / Agents / Models / Workflows / Automations
└── Connected Ecosystem
    ├── GitHub  → account/org identity
    ├── Google  → account identity
    ├── Apollo  → account identity
    └── ...
```

**Nothing is automatically reconnected.** Discovery output is read-only
evidence.

---

## 7. Discovery output requires fingerprints

Every discovered thing needs an identity strong enough for dedup:

- **Host:** `host_type`, `host_installation_id`, `owner`, `machine/device`,
  `account`
- **Connection:** `provider`, `external_account_fingerprint`, `host`,
  `access_surface`, `auth_owner`
- **Resource:** `resource_type`, `provider`, `native_id`, `host`,
  `version`, `capabilities`, `fingerprint`

Goal resolution — distinguish:

```text
GitHub / spineworkspace / Claude   / MCP
GitHub / spineworkspace / Devin    / native
GitHub / spineworkspace / OpenCode / CLI
```

into:

```text
Provider: GitHub → External Account: spineworkspace
Routes: [Claude/MCP, Devin/native, OpenCode/CLI]
```

---

## 8. Audit envelope — target shape

`authProvider=descope-accesskey` is the floor, not the ceiling. The
event envelope evolves toward:

```text
tenant_id, user_id
host_type, host_installation_id, host_account_id
provider_id, external_account_id
resource_id, connection_id, route_id, capability_id
work_id, session_id, conversation_id
auth_method, provider_auth_owner
execution_id, correlation_id
```

This is what later answers: who did it, where it started, which host
executed it, which account was touched, which existing connection was
reused, which Work caused it, and what evidence resulted.

---

## 9. Frozen sequence

```text
PR #196 (host identity + declared discovery)
  → DEPLOY STAGING                                    [done]
  → fix mcppool originating-host identity
  → bind Devin
  → bind Zed
  → run Customer Zero discovery
  → persist discovered estate into Spine
  → resolve provider/account identities
  → deduplicate connections logically
  → build Customer Zero Ecosystem Graph
  → attach actual Work
  → chats / sessions / context / memory
  → SpineWorkspace projection
  → cross-host continuity
```

**Do not** make the next task "add more MCPs". Infrastructure success
(8 hosts authenticate) is not product success. Product success:

```text
open SpineWorkspace → SpineWorkspace / Customer Zero → Ecosystem
→ 8 discovered hosts with their real MCPs/plugins/skills/agents/
  models/workflows/automations
→ existing GitHub/Google/Apollo/... connections
→ same accounts unified, different accounts preserved
→ zero provider reconnections required
```

Then one real Work item proves ChatGPT → Work → Devin → existing GitHub
route → evidence → Spine → Claude/Codex continues the same Work.
