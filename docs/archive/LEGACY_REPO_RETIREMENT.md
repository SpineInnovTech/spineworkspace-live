# Legacy Repo Retirement — Canonical Ownership & Cutover

**Purpose:** Record the live-owned retirement status for legacy repos and folders so `integratewise-live` remains the only operational source of truth.

**Policy:** All active development, runtime wiring, and documentation truth live in this repo. Legacy repos are either already canonicalized here or remain extraction-only references until their remaining items are closed.

---

## 1. Retirement manifest

| Legacy source | Canonical destination in live | Status | Last extracted / verified items | Cutover proof |
| ------------- | ----------------------------- | ------ | ------------------------------- | ------------- |
| `glowing-pancake-main` | `apps/dev-portal` | **Canonicalized in live** | Ops Portal package ownership, deploy docs, MCP/Python references, live AI-context alignment | `apps/dev-portal` docs and runtime files identify this app as the sole in-repo owner |
| `integratewise-knowledge-bank` | `packages/knowledge-bank-ui` | **Canonicalized in live** | Standalone Knowledge Bank UI shell, types, mock API, package metadata | `packages/knowledge-bank-ui` is now a first-class workspace package with README + package.json + tsconfig |
| `integratewise-brainstroming` | `apps/web`, `services/*`, `packages/*`, `docs/*` | **Extraction only** | Connector and accelerator patterns, Knowledge UI patterns, Accounts Intelligence and SQL references | `docs/SINGLE_REPO_CONSOLIDATION.md` and this manifest define live as the only active runtime |
| `integratewise-ai-workspace-temp` | `apps/web`, `services/*`, `supabase/`, `sql-migrations/`, `docs/*` | **High-risk extraction only** | Specs, SQL references, Brainstorming Layer ideas, webhook worker history | Direct code import is disallowed; conflicted Next.js source is reference-only |

---

## 2. Migration matrix

| Source repo | Capability / asset | Destination in live | Decision | Status | Cutover proof |
| ----------- | ------------------ | ------------------- | -------- | ------ | ------------- |
| `glowing-pancake-main` | Ops Portal UI and docs | `apps/dev-portal` | Keep | Reconciled | `apps/dev-portal` is documented as the sole canonical owner |
| `glowing-pancake-main` | MCP and Python intelligence wiring references | `apps/dev-portal/mcp-server`, `apps/dev-portal/python-intelligence` | Keep | Reconciled | In-repo docs/config now point to IntegrateWise runtime names |
| `integratewise-knowledge-bank` | Standalone Inbox/Search/Topics/Demo UI | `packages/knowledge-bank-ui` | Keep | Reconciled | Workspace package metadata added; old folder no longer needed for ownership |
| `integratewise-knowledge-bank` | Session/topic mock contracts | `packages/knowledge-bank-ui/types.ts`, `services/api.ts` | Keep | Reconciled | Live package remains the only kept source |
| `integratewise-brainstroming` | Connector + accelerator patterns | Existing connector, intelligence, and web packages | Keep where live-aligned | Already mostly landed | `docs/SINGLE_REPO_CONSOLIDATION.md` documents live wiring |
| `integratewise-brainstroming` | Knowledge UI reference surfaces | `apps/web` + `packages/knowledge-bank-ui` + `services/knowledge` | Keep where useful | Landed / tracked | `docs/KNOWLEDGE_UI_IMPLEMENTATION.md` and this matrix |
| `integratewise-brainstroming` | Provider-by-provider webhook flow references | `services/webhook-ingress`, `services/gateway`, `services/loader`, live docs | Keep only live-owned truth | Reframed | Active docs now point to live code/docs, not sibling repos |
| `integratewise-ai-workspace-temp` | Next.js app structure and conflicted configs | None | Drop as direct source | Closed | Reimplementation-only policy recorded here and in consolidation docs |
| `integratewise-ai-workspace-temp` | Product specs, schema notes, SQL ideas | `docs/*`, `supabase/`, `sql-migrations/` | Keep selectively | Ongoing | Use as historical/spec reference only |
| `integratewise-ai-workspace-temp` | Historical `integratewise-webhooks` worker details | Live docs + archive note | Keep as archive | Reframed | Operational webhook truth now stays in live |

---

## 3. Deletion gate

Delete a legacy source only when all of the following are true:

1. `integratewise-live` contains the canonical destination or an explicit drop decision.
2. No active doc in `integratewise-live` sends engineers to the legacy source for current operational truth.
3. No runtime code in `integratewise-live` depends on sibling repo paths.
4. Any remaining legacy-only content is either archived in live docs or explicitly marked dropped.

**Note:** Filesystem deletion is the final cleanup step. If a sibling repo still has local-only changes, keep deletion separate from the in-repo cutover so no user work is lost.
