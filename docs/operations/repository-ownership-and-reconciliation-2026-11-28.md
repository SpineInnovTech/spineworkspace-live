# Repository Ownership, Reconciliation & Multi-Host Distribution Matrix (2026-11-28)

Trace: SPINE-OPS -> SPINE-GOV -> SPINE-DIST

## 1. Authoritative Repository Ownership Matrix

| Repository / Local Path | Remote / Origin | Role & Authority | Protected / Write Policy |
| --- | --- | --- | --- |
| `iworg/spineworkspace-live` ([`/Users/nirmal/Github/spineworkspace-live`](file:///Users/nirmal/Github/spineworkspace-live)) | `git@ssh.bitbucket.org:iworg/spineworkspace-live.git` | Canonical backend, Platform runtime, Cloudflare Workers deployment ownership, and synced Spine Network skills catalog (`skills/spine-*`). Source remote moved from GitHub to Bitbucket on 2026-12-02. | Active primary monorepo (`cloudflare-workers-builds` primary with gated `wrangler versions upload` on `main`) |
| `SpineInnovTech/SpinePlatform-Figma-Wire` ([`/Users/nirmal/Github/SpinePlatform-Figma-Wire`](file:///Users/nirmal/Github/SpinePlatform-Figma-Wire)) | `https://github.com/SpineInnovTech/SpinePlatform-Figma-Wire.git` | Active Builder.io and Figma Make Platform frontend | Active Platform UI repo (`postinstall` font fetch via `.figma/make/fetch-fonts.mjs`, 132/132 unit tests) |
| `NirmalPrinceJ/spineplatform` ([`/Users/nirmal/Github/spineplatform`](file:///Users/nirmal/Github/spineplatform)) | `git@github.com:NirmalPrinceJ/spineplatform.git` | Existing Platform prototype and original skills distribution source (`36ea4a8`) | Reconciled: misleading `workspace-live` remote removed so commits never push blindly to personal `NirmalPrinceJ/spineworkspace-live`; Grok PWA test fixed |
| `NirmalPrinceJ/spineworkspace-live` | Personal GitHub mirror/history | Non-canonical personal fork/mirror of `spineplatform` (`36ea4a8`) | Do NOT use as canonical backend; canonical backend is `SpineInnovTech/spineworkspace-live` |
| `NirmalPrinceJ/spine-marketplace` | Personal/marketplace catalog repo | External marketplace packaging repo (`PR #1` merged with 5 initial skills; `PR #2` open) | External marketplace publication remains explicitly gated (`spine.published: false`) until reviewer sign-off |
| Lovable Account Success & TAM ([`/Users/nirmal/Github/account-success`](file:///Users/nirmal/Github/account-success)) | `NirmalPrinceJ/account-success` / `7961e42c-9b6e-465a-aaa1-e798fdba1f14` | Live YC review desk demonstration workbench | **PROTECTED — DO NOT MODIFY, SYNC, PUSH, OR REDEPLOY** |
| `NirmalPrinceJ/slate-plum-terra-finch` (`finch`) | Protected remote | Protected demo remote | **PROTECTED — DO NOT TOUCH** |

---

## 2. Multi-Host Skills Distribution Lifecycle Matrix

All 6 canonical skills (`spine-network`, `spine-connectors`, `spine-context`, `spine-governance`, `spine-continuity`, `spine-twin` at version `0.1.0`, digest `f3b842636043`) live in a single canonical `skills/` directory and are deterministically generated across AI hosts via `scripts/sync-skills-distribution.mjs`.

| Host / Surface | Generated | Packaged | Published | Installed (Local Dev) | Authorized | Invoked (Live Proof) | Evidence / Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Claude Code / Desktop** | Yes (`.claude-plugin/*`, `distribution/claude`) | Yes (`0.1.0`) | **False** (`spine.published: false`) | Partial (dev workspace plugins) | Partial | Pending external install test | Manifests validated by `scripts/skills-distribution.test.mjs` |
| **Cursor** | Yes (`.cursor-plugin/*`, `.mcp.json`, `distribution/cursor`) | Yes (`0.1.0`) | **False** (`spine.published: false`) | Partial (local `.cursor-plugin` + `.mcp.json`) | Partial | Pending external install test | Reconcile `spine-twin` (6th skill) with `NirmalPrinceJ/spine-marketplace` before public publish |
| **Gemini / Antigravity CLI** | Yes (`gemini-extension.json`, `distribution/gemini`) | Yes (`0.1.0`) | **False** (`spine.published: false`) | Yes (local Antigravity plugins active) | Yes (Builder DSI & SpineWorkspace MCP configured) | Verified on local Antigravity MCP calls | External Gemini Extension registry publication pending |
| **ChatGPT / OpenAI Apps** | Yes (`distribution/chatgpt/package.json`) | Yes (`0.1.0`) | **False** (`spine.published: false`) | No (local ChatGPT Desktop uses encrypted `.data` + `app_pairing_extensions`) | Pending OAuth/Connector registration | Pending live runtime probe | `spine.published: false` enforced by `sync-skills-distribution.mjs` |
| **VS Code / Copilot** | Yes (`distribution/vscode/package.json`) | Yes (`0.1.0`) | **False** (`spine.published: false`) | No | Pending | Pending | Enforced by `sync-skills-distribution.mjs` |
| **Generic MCP (`https://mcp.spineworkspace.com/mcp`) & `AGENTS.md`** | Yes (`agentsmd/AGENTS.md`, `distribution/generic-mcp`) | Yes (`0.1.0`) | **False** (`spine.published: false`) | Configured in `.mcp.json` | Pending runtime E2E check | Pending live L5/L6 probe | Shared endpoint `https://mcp.spineworkspace.com/mcp` |
