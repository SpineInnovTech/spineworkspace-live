# Consolidated Agent Sessions & Cross-Agent Learnings (2026-11-27)

> **Purpose:** Single engineering reference consolidating learnings from **510 harvested sessions** across **Hermes** (65), **Claude** (11 local + 42 cloud PRs), **Cursor** (39 local + 36 cloud PRs), **Grok** (13 local + App-Builder export), **Lovable** (28 artifacts + build commits), **Codex** (82 local + 12 cloud PRs), **Antigravity** (57), **Kiro CLI/IDE** (98), **OpenCode** (13), and **v0** (13).
> **Harvester:** `/Users/nirmal/dev-spine-vault/iw-spine-memory/bin/session-harvest.py` · **Desk Artifact:** `~/dev-spine-vault/iw-spine-memory/artifacts/consolidated-agent-learnings-2026-11-27.md`

---

## 1. Consolidated Coverage Summary

- **Total Sessions Consolidated:** `510` (`108,865` messages, `36,965` tool calls)
- **Breakdown by Agent:** `kiro-cli` (85), `codex` (82), `hermes` (65), `antigravity` (57), `cloud-claude` (42), `cursor` (39), `cloud-cursor` (36), `lovable` (28), `cloud-v0` (13), `grok` (13), `kiro-ide` (13), `opencode` (13), `cloud-codex` (12), `claude` (11), `cloud-kiro` (1)
- **Status Spread (438 substantive items):** `Done: 327`, `In progress: 90`, `Blocked: 21`
- **Secret / Path Redaction Scan:** `0` secret matches across `sessions/` and `LATEST.md`.

---

## 2. Architecture & Codebase Learnings Applied to `spineworkspace-live`

1. **Extend `services/dev-mcp` (`dev-mcp.spineworkspace.com/mcp`) — Do Not Duplicate** *(Claude + Hermes)*
   - `services/dev-mcp` + `services/mcp-pool/manifests/dev-mcp.yaml` (`PR #831`) already provide the 17 core dev tools (`repo_*`, `code_search`, `file_read`, `model_free_*`, `patch_*`, `checks_run`, `lovable_projects`, `design_read`, `deploy_manifest_prepare`). Never add development tools to customer-runtime `services/hermes` (`GOVERN`/`CONNECTOR`/`MCP_POOL`).
   - Free-model routing uses `https://gateway.spineinnovtech.com/compat/chat/completions` with an account-owned least-privilege Cloudflare token (`AI Gateway Run`).

2. **Canonical 6-App Surface & Platform Contract Authority** *(Cloud-Claude + Codex + Antigravity)*
   - `apps/` holds exactly 6 canonical apps (`platform`, `web`, `agentic-home`, `admin`, `marketing`, `docs`), `0` drift in `scripts/inventory/audit-component-value.mjs`.
   - `scripts/validate/check-platform-contract.mjs` governs the `137`-op Platform API contract, `48` SDK routes, and `27` frontend pairing ops (`account-success`, `archive-to-app-bridge-85`, `spineplatform`).
   - Keep **Spine InnovTech** corporate (`spinemarketing`) strictly separate from **SpineWorkspace** product (`apps/marketing`).

3. **Two-Phase Adaptive Spine & Multi-Tenant Isolation** *(Hermes + Cloud-Claude + Grok + Antigravity)*
   - Neon Base Schema v1 migrations `114` & `115` + D1 schema versioning (`services/schema-ai`, `packages/spine-schema`) support org-level evolved schema inheritance for joining members without resetting to v1.
   - `mcp.neon.tech` and `auth.spineworkspace.com` remain separate trust authorities; audit records must carry Spine-owned tenant/principal attribution and decision receipts.
   - Candidate additions from Grok App-Builder (`spineplatform`): 3-mode multimodal `FabricObject` (`Referenced`, `Managed`, `Derived`), 5-tier `submit_host_evidence` trust model (`Provider verified` → `Human verified`), customer BYO-agent registration, and `S026` Platform Home refinements (*Context Coverage*, *Active Twin Sessions*, proposal review deep-links).

4. **Lovable 10 Workbench Rules & Honest L0–L6 Evidence Discipline** *(Lovable + Cursor + Codex)*
   - **State Integrity:** Keep decision states strictly distinct (`Proposed → Approved → Handed over → In progress → Done → Verified`). Approving never implies executed.
   - **Honest UI States:** Never display placeholder proposals or fake `"live"` indicators; render explicit state banners (`not connected`, `unavailable`, `restricted`, `stale`, `missing`) and cite metric source + freshness.
   - **Context-Aware Twin & Governed Memory:** Scope Twin prompts to the selected entity (`focus` ID) and route memory promotions (`Team` / `Account` / `Workspace`) through the Approval Gate.
   - **L0–L6 Evidence:** Never claim `L5/L6` (authenticated write + provider readback + audit) from `L1–L4` fixture or unauthenticated checks.

5. **Cloudflare / Auth / Local Environment Operational Pitfalls** *(Hermes + Grok + Cursor + Codex)*
   - **Binding Isolation:** Test and Prod workers (`-test` vs `-prod`) must never share D1, KV, or R2 bindings (`services/context/wrangler.toml`, `scripts/smoke/verify-gateway-bindings.mjs`).
   - **Dropbox-Symlinked `~/.hermes`:** Avoid storing large caches, lockfiles, or unix-socket `ControlMaster` paths inside Dropbox-synced `~/.hermes`; large binaries/symlinks must be stripped before cloud transfer.
   - **Dynamic OAuth Hosts on `auth.spineworkspace.com`:** Live registrations recorded for Cursor (`dyn_dd75ff0599334a9a`) and Grok (`dyn_c705c85aac084a4b`) against `https://mcp.spineworkspace.com/mcp`.

---

## 3. Open Action Items Surfaced Across Blocked & In-Progress Sessions

| Area | Open Item | Source Agent(s) |
| :--- | :--- | :--- |
| **Repo PRs & Gates** | Review/merge open PRs (`#890` Provider Management capability renames, `#887` `iw-fallback`/`iw-continuity` Claude plugins, `spine-marketplace#2` domain packs) and unblock CI billing/Vercel account limits where reported. | `cloud-claude`, `cloud-codex` |
| **MCP & Govern Execution** | Complete Integration Management execution wiring behind Govern after OAuth token signing verification, and land SEC-01..SEC-05 MCP tenant-isolation fixes in `spineworkspace-live`. | `hermes`, `antigravity` |
| **Dev MCP Provisioning** | Add the 5 lifecycle tools (`agent_list`, `task_delegate`, `task_status`, `task_result`, `contract_evidence`) to `services/dev-mcp` and provision `dev-mcp.spineworkspace.com/mcp` with a least-privilege Cloudflare token. | `claude`, `hermes` |
| **Design / Spec Porting** | Decide whether to port `FabricObject`, `submit_host_evidence` trust tiers, BYO-agent registration, and `S026` KPI refinements from `NirmalPrinceJ/spineplatform` into `spineworkspace-live`. | `grok`, `antigravity` |
