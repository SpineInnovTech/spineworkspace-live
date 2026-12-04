# SpineInnovLabs continuity Kanban

## 2026-11-25 — agent skills

- Branch `cursor/add-ui-agent-skills-6359`. Installed every skill from `vercel/next.js`, `vercel/workflow`, `vercel-labs/agent-skills`, `nextlevelbuilder/ui-ux-pro-max-skill`, and `vercel/components.build` into `.agents/skills/`.
- `skills-lock.json` now lists 36 skills. No product runtime, schema, or deploy change.
- Follow-up: token skill no longer prints credential values; UI search commands use `scripts/search.py` from the skill directory.
- Platform shell: keyboard focus, announced binding state, and a button to close page search. Branch `cursor/platform-shell-keyboard-6359`.

## 2026-11-13 — combined map

- Branch `cursor/backend-frontend-map-1f34`. Map: `docs/evidence/2026-11-13/combined-backend-frontend-map.md`.
- Baseline `8692d0c67`. 59 destinations, 27 API groups, 44 services, 12 domains. No service rename, no navigation move, no deploy.
- Open: symbol-level records, reconciliation owner, `core-engine` completed-status claim, four catalog bindings that disagree with live reads.

## 2026-10-09 (remaining gaps)

## Current — 2026-11-13

- Platform console ownership continues on `cursor/pixel-perfect-platform-df70`. Workspace scope, projection provenance, and Estate Hub recorded counts use the 16px console card. Verdict remains PARTIALLY COMPLETE. No authenticated browser pass. No deploy.
## 2026-11-13 — Local MCP development

- Gateway workbench transport: `/api/v1/mcp` and `/api/v1/mcp/sse` forward to the existing connector after the app session is verified.
- Bridge aliases: `SPINE_GATEWAY_URL`, `SPINE_AUTH_TOKEN`. Public MCP host unchanged.
- Handoff: `2026-11-13/session-local-mcp-development-cursor-handoff.md`.
- Not deployed. `@spineworkspace/mcp-bridge` is private.

## 2026-10-09 (remaining gaps)

## Now

- `dev` @ `575c4c579` (through #399). Working tree has the remaining-gaps evidence update (uncommitted).
- **G-14 Class A:** vault Descope project already has eight `iw-host-*` keys with `host_adapter`, including `devin`. No re-mint. No deactivation.
- **AUTH-01 live:** two test-user sessions minted. `gateway.test` `/health` 200. `auth/me` and discovery **401 Invalid audience**.
- **G-26, MCP-01, T1–T3:** NO-GO. Those evidence rows do not exist.

## Next

1. Cut the TEST gateway over to the vault Descope project (deploy), then re-run the two-tenant matrix until `auth/me` stamps two distinct tenants.
2. Class B provider dashboard rotations (OmniRoute, Neon, ZAI, Perplexity, SuperhumanDocs, AWS/Kiro). History purge stays approval-gated.
3. Only after those rows exist: G-26 fleet default, MCP-01, T1–T3.

## Waiting

- No preview/prod deploy in this pass. Compiled EffectiveConfig is not the fleet default. MCP was not republished.
