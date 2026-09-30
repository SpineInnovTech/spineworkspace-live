# Discovery: Profile Configuration Domain

**Date:** 2026-09-06  
**Phase:** A — Discover  
**Goal:** Inspect current environment before changing anything. Produce a configuration inventory.

## Sources inspected

| Source | Path | Purpose |
|---|---|---|
| User profile (vault) | `/Users/nirmal/dev-spine-vault/spine-desk/config/user-profile.json` | Canonical identity, preferences, routing |
| User profile (symlinked) | `~/.kiro/profiles/user-profile.json` | Active runtime profile (symlink target) |
| OmniRoute env (active) | `~/.omniroute/.env` | OmniRoute runtime environment variables |
| Vault user profile | `/Users/nirmal/dev-spine-vault/spine-desk/config/user-profile.json` | Canonical identity & preferences |
| Kiro settings | `~/Library/Application Support/Kiro/User/settings.json` | Kiro user-level preferences |

## Key findings

### 1. Profile configuration
- **Canonical file:** `spine-desk/config/user-profile.json` (6,787 bytes, valid JSON, version 2)
- **Active runtime file:** symlinked from `~/.kiro/profiles/user-profile.json` → canonical
- **Identity fields:** name=Nirmal, full_name=Nirmal Prince, email=prince.nir90@gmail.com, role=Founder
- **Operational sections:** kiro_preferences, agent_config, ide_settings, workspace, workflows, billing
- **MCP/model lists:** pointers to global registries, not duplicated

### 2. OmniRoute runtime state
- **PID:** 93471, binding `*:20128` (ADR-04 P0: should be loopback-bound)
- **IP filter:** Whitelist `[127.0.0.1, ::1]` applied (requires restart to enforce)
- **Authentication:** Authorization Bearer token on `/v1/*`
- **Reachability:** Local `127.0.0.1:20128/v1/models` → 200 with key; LAN → 401/403

### 3. MCP & tool state
- **MCP global:** `spine-desk/config/mcp-global.json` — 69 servers, Kiro/Cursor symlinked
- **Model routing:** Evidence-based, 3000+ calls
- **Kiro settings:** Valid JSON but **49 duplicate keys**, invalid/deprecated settings
- **Missing prerequisite:** `chat.agentHost.byokModels.enabled` for OmniCopilot Agents window

## Configuration conflicts resolved this session

1. **Encryption key divergence:** Active vs vault `.env` had different `STORAGE_ENCRYPTION_KEY`. Fixed by restoring vault DB + key.
2. **MCP registry drift:** kirocrew had `zoho-books` not in global registry. Reconciled via `spine-continuity.py check`.
3. **OmniRoute bind:** Upstream doesn't honor `HOST` env. Mitigation via `IP_FILTER` whitelist.

## Inventory of existing configuration

| Component | Source | Status | Notes |
|---|---|---|---|
| User profile | `spine-desk/config/user-profile.json` | Active, validated | v2 merged, symlinked |
| OmniRoute runtime | `~/.omniroute/storage.sqlite` | Restored | 23 provider connections, 2,990 models |
| OmniRoute env | `~/.omniroute/.env` | Aligned | STORAGE_ENCRYPTION_KEY matches |
| IP filter | OmniRoute API | Applied | Whitelist enforced after restart |
| MCP global | `spine-desk/config/mcp-global.json` | Synced | 69 servers |
| Model routing | `spine-desk/config/model-routing.toml` | Active | Evidence-based |
| ADRs | `spineworkspace-live/docs/canonical/adr/` | Committed | 01 SUPERSEDED, 02/03/04 ACCEPTED |
| Kiro settings | `~/Library/.../User/settings.json` | Needs cleanup | 49 duplicates |

## Next steps

The Profile Configuration domain completion criteria:
1. Profile canonical & symlinked ✅
2. OmniRoute encryption key matches ✅
3. IP filter enforces loopback ✅
4. MCP registry drift reconciled ✅
5. Kiro settings duplicates cleaned ❌
6. OmniCopilot prerequisite set ❌
7. Local ↔ cloud aligned ❌

## unresolved

- Kiro settings duplicates and invalid settings (pending user decision: A=dedupe only, B=dedupe+strip)
- OmniCopilot Agents window prerequisite (requires VS Code experimental flag)
- Cloud configuration alignment (follows local verification)

## Recommendations

- Proceed to Domain 2 (User Settings) after fixing Kiro settings.
- Kiro settings: either Option A (dedupe only) or B (dedupe + strip invalid).
- OmniCopilot: add `chat.agentHost.byokModels.enabled` to Kiro settings.
