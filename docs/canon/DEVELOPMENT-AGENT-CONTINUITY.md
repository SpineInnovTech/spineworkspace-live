# Development Agent Continuity Plane — Cross-Host Operating Contract

**Status:** OPERATIONAL CANON — binding for all IDE and cloud coding agents (`antigravity`, `cursor`, `kiro`, `claude-code`, `codex`, `devin`, `opencode`, `windsurf`, `zed`, `jules`)
**Authority:** `AGENTS.md` ("Continuity first: no agent starts as a silo"), Runtime Invariant #16 (`Supermemory`), Runtime Invariant #31 (`Rule R31`)
**Related:** [`DEVELOPER-ENTRY-POINTS.md`](DEVELOPER-ENTRY-POINTS.md) · [`docs/evidence/2026-10-22/continuity-first-rule.md`](../evidence/2026-10-22/continuity-first-rule.md) · [`config/hosts/host-adapters.json`](../../config/hosts/host-adapters.json)

---

## 1. Why This Exists (No Agent Starts or Finishes as a Silo)

Every coding host keeps its own native local session store:

| Host (`adapter_id`) | Native Local Session / Brain Store | In-Repo Projection Surface |
| :--- | :--- | :--- |
| **`antigravity`** | `~/.gemini/antigravity/brain/<conversation-id>/` | `GEMINI.md`, `.agents/skills/`, `.agents/rules/` |
| **`cursor`** | `~/.cursor/projects/`, `agent-transcripts/` | `.cursor/`, `.cursorrules` |
| **`kiro`** | `~/.kiro/sessions/` | `.kiro/steering/`, `.kiro/settings/mcp.json`, `.kiro/profiles/` |
| **`claude-code`** | `~/.claude/projects/*.jsonl` | `CLAUDE.md`, `.claude/` |
| **`codex`** | `~/.codex/sessions/*.jsonl` | `.codex/config.toml` |
| **`devin`** | `~/.local/share/devin/cli/summaries/*.md` | `.devin/memory/BRAIN.md`, `.devin/` |
| **`opencode`** | `~/.local/share/opencode/storage` | `.opencode/` |
| **`windsurf`** | `~/.codeium/windsurf/memories` | `.windsurf/rules/` |

When an engineer switches from **Antigravity → Cursor → Kiro → Codex**, native tool transcripts stay in their host-owned directories (just as external SaaS systems remain source authorities in the product).

To guarantee that **continuity and memory remain constant across tool switches**, every onboarded agent MUST bind to the **Development Agent Continuity Plane** before starting work and before ending a session:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│  1. CANONICAL AGENT PACK (Committed in Repo)                            │
│     AGENTS.md · .agents/skills/ · .agents/rules/                        │
│     docs/canon/DEVELOPMENT-AGENT-CONTINUITY.md                          │
└─────────────────────────────────────────────────────────────────────────┘
                                    ▲
                                    │ thin host projections (never silos)
        Antigravity ── Cursor ── Kiro ── Codex ── Claude Code ── Devin
             │            │        │       │           │           │
             └────────────┴────────┴───────┴───────────┴───────────┘
                                    │
         ┌──────────────────────────┴──────────────────────────┐
         ▼ READ (Session Start)                                ▼ WRITE (Session End)
┌────────────────────────────────────────┐   ┌────────────────────────────────────────┐
│  pnpm continuity:read                  │   │  pnpm continuity:handoff               │
│  1. $SPINE_VAULT/.../LATEST.md         │   │  1. docs/continuity/LATEST-HANDOFF.md  │
│  2. origin/continuity/sessions         │   │  2. $SPINE_VAULT/.../LATEST.md (desk)  │
│  3. docs/continuity/LATEST-HANDOFF.md  │   │  3. Supermemory curated summary card   │
│  4. Supermemory recall (spineworkspace)│   │     (tag: spineworkspace, no raw logs) │
└────────────────────────────────────────┘   └────────────────────────────────────────┘
```

---

## 2. Mandatory Session-Start Read Contract (`pnpm continuity:read`)

Before proposing or editing any file in `spineworkspace-live`, every agent MUST execute:

```bash
pnpm continuity:read
```

(`node scripts/agent-continuity.mjs read`)

This resolves the latest cross-agent state in strict precedence order:
1. **Immediate In-Repo Handoff (`docs/continuity/LATEST-HANDOFF.md`):** Written synchronously at the end of the previous agent session so switching from Antigravity to Cursor or Kiro has zero 30-minute harvest lag.
2. **Desk Vault (`$SPINE_VAULT/iw-spine-memory/LATEST.md` & `STATUS.md`):** Aggregated every 30 minutes across Kiro, Codex, Cursor, Antigravity, OpenCode, and GitHub PRs by `session-harvest.py`.
3. **Remote Continuity Data Branch (`origin/continuity/sessions:LATEST.md`):** For cloud sandboxes or fresh checkouts (`git fetch -q origin continuity/sessions && git show origin/continuity/sessions:LATEST.md`).
4. **Supermemory Episodic Recall (`containerTag: "spineworkspace"`):** When `SUPERMEMORY_API_KEY` is present in the environment, searches curated session summaries for historical context and prior architectural decisions.

---

## 3. Mandatory Session-End Write Contract (`pnpm continuity:handoff`)

Before concluding a work session or switching tools, every agent MUST record a structured, redacted handoff:

```bash
pnpm continuity:handoff \
  --host "<antigravity|cursor|kiro|codex|claude-code|devin>" \
  --goal "<concise summary of session goal>" \
  --decisions "<key architectural/implementation decisions>" \
  --gates "<verification commands and pass counts>" \
  --open "<remaining open items or next steps>"
```

### What `pnpm continuity:handoff` does automatically:
1. **Captures Git Provenance:** Current branch, `HEAD` commit SHA, and modified/untracked file count.
2. **Enforces Fail-Closed Redaction:** Scans the handoff payload for secret patterns (`sk-`, `ghp_`, `xoxb-`, `eyJ...`, `INFISICAL_`, `Bearer `) and raw machine home paths (`/Users/<username>/`). Any match aborts the write with exit code `1`.
3. **Updates `docs/continuity/LATEST-HANDOFF.md`:** Ensures the very next agent tool opened in this checkout sees the exact state immediately.
4. **Syncs Curated Summary Card to Supermemory (Runtime Invariant #16):** When `SUPERMEMORY_API_KEY` is set, pushes a compact curated summary card (`containerTag: "spineworkspace"`, `customId: "dev-handoff-<date>-<host>-<sha>"`, `curated: true`) — never raw transcript firehose.

---

## 4. Dot-Folder Governance & Thin Projection Rule

1. **Canonical Source of Truth:**
   - Skills, workflows, and engineering standards live in `.agents/skills/` and `.agents/rules/spine-workspace-runtime-invariants.md`.
   - Host discovery paths live in `config/hosts/host-adapters.json` and `config/fabric/discovery/host-manifests/*.yaml`.
   - Global MCP definitions live in `config/capabilities/mcp-global.json`.
2. **Thin Per-Host Dot Folders:**
   - `.cursor/`, `.kiro/`, `.claude/`, `.codex/`, `.devin/`, `.windsurf/`, `.vscode/`, `.zed/`, `.augment/`, `.roo/`, `.clinerules/` are **projections** for their respective host runtimes.
   - Never store exclusive architectural rules or unshared session handoffs inside a single host's dot folder without projecting them through `docs/continuity/LATEST-HANDOFF.md` and `.agents/rules/`.
3. **Separation from Product Continuity:**
   - `services/continuity`, MCP `get_my_continuity`, and `services/mcp-connector/src/continuity-bridge.ts` govern **customer & runtime Twin work continuity** inside SpineWorkspace.
   - `docs/canon/DEVELOPMENT-AGENT-CONTINUITY.md` and `scripts/agent-continuity.mjs` govern **engineering agent continuity** across developer IDEs and cloud coding agents.
   - `plugins/iw-continuity` governs the **founder's continuity across Claude apps** (claude.ai, Claude desktop, Cowork, Claude Code) and the external Nous Research Hermes Agent, through the Supermemory namespace `integratewise`. That namespace takes whole-session captures, so it stays separate from the curated `spineworkspace` namespace above. The plugin never writes to `spineworkspace`. Nous Hermes is unrelated to `services/hermes`.
   - Mintlify (`apps/docs`) documents product & triage architecture; it is never used as a live dump for developer chat transcripts.
