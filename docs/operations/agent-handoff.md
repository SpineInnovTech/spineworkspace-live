# Agent handoff — continue the build

**Updated:** 2026-11-25. **Branch:** `claude/lucid-ptolemy-lvuq11`. **Pull request:** SpineInnovTech/spineworkspace-live#857 (draft).

Any agent that continues this work (Claude Code, Cursor, opencode on OpenRouter, Codex) reads, in order:
the continuity board (`git fetch -q origin continuity/sessions && git show origin/continuity/sessions:LATEST.md`),
`AGENTS.md`, then this file. Keep this file current: when you finish a step, update "Done" and "Next".

## Rules that apply to every agent here

- Work on `claude/lucid-ptolemy-lvuq11` only. Never push to `main` or `dev`. Never force-push.
- No deployment of any kind. Vercel is not a deployment target (ADR-2026-11-25-01).
- No mock connectors, simulated connection success, hard-coded statuses or fabricated evidence. Missing evidence shows as `unknown` or `not_reported`.
- No secrets in files. Configs reference variables only (`{env:VAR}`, `${VAR}`).
- Every commit carries the AGENTS.md proof lines (Proof, Boundary, Trace, Evidence) and a `docs/CHANGELOG.md` entry.
- Run the tests for each package you touch. Report pre-existing failures as pre-existing; do not hide or skip them.

## Settled decisions (do not reopen)

1. One canonical monorepo with five apps: `apps/platform`, `apps/web`, `apps/admin`, `apps/marketing`, `apps/docs` (ADR-2026-11-25-01).
2. One Auth on Neon Auth. No Descope for product sign-in.
3. **Only the Workbench (`apps/web`) starts with onboarding.** Sign-up, sign-in and onboarding for every customer live there (`apps/web/proxy.ts` gate).
4. **The Platform console (`apps/platform`) is for organization founders (owners) and admins only, and opens without onboarding.** A browser session exists only for a verified owner or admin (`apps/platform/lib/server/session.ts`); `/onboarding` redirects to the console home.
5. `apps/admin` is the Spine InnovTech operator control plane, with no sign-up.
6. Connections: ten lifecycle states (including `unverified`) and eight readiness dimensions from `packages/contracts/src/connection-state.ts`. The resolver is presentation-only (`authoritative: false`) and never a grant.
7. Composio is the default connection broker (ADR-2026-11-23-01). Nango stays frozen. Do not add another OAuth estate.
8. One connector catalog: Gateway `/api/v1/connectors/catalog` plus `packages/connectors`. MCP servers belong in the MCP Marketplace, not the Connector Marketplace.

## Done

- Connection State Resolver v1 (`packages/contracts/src/connection-state.ts`, 30 tests).
- ADR-2026-11-25-01 (five apps; Lovable or direct deployment).
- Platform console no longer starts with onboarding (`apps/platform/app/(shell)/onboarding/page.tsx` is a redirect).
- OpenRouter fallback runtime (`opencode.json`, this file).

## Next: connector slice 2 — the Platform connection registry consumes the resolver

1. Gateway registry route: `services/gateway/src/connection-registry*.ts` serves rows with the five persisted states.
   Platform proxies it at `apps/platform/app/api/v1/integration-manager/connection-registry`.
2. In `apps/platform/components/integration-manager/connection-registry.tsx`, map each row through
   `resolveConnectionState({ connection, evidence, now })`. Show the lifecycle state, its reason code and the
   eight readiness checks with state, source and observed time. Pass only evidence that the registry actually
   returns. Do not invent probe, sync or consent fields.
3. Update `connection-registry.test.tsx` and `connection-lifecycle.test.tsx`: a row with no evidence shows
   `unverified` or `not_connected`, never `connected`; a revoked row shows `disconnected`.
4. Then the Connector Marketplace lists every Connector and Plugin asset from the one catalog, each with its resolved state.

Later slices: 3 connectivity probe; 4 per-user authorization on Composio; 5 first sync; 6 onboarding Connect step in `apps/web`;
7 end-to-end run with one real business app and one AI host.

## Known baseline (pre-existing, not caused by this branch)

- `apps/platform/lib/platform-route-manifest.test.ts`: `/customer-success`, `/customer-success/accounts/[accountId]` and `/technical-operations` have page files but no manifest entry.
- `scripts/check-architecture-boundaries.mjs`: one R25 violation, `apps/web/components/workbench/workbench-client-wrapper.tsx` → `@spineworkspace/context-contracts`.
- CircleCI has no credits, so CI gates do not run. Vercel checks on pull requests are not evidence.

## Fallback runtime when Claude limits are reached

`opencode.json` at the repository root runs opencode on OpenRouter. The default model is `x-ai/grok-4.7`. This file loads with the existing instructions (`docs/agent-context/AGENT-OPERATING-CONTRACT.md`, `.agents/rules/*.md`).

```bash
export OPENROUTER_API_KEY=<your OpenRouter key>   # in a Claude cloud session with the saved network secret: proxy-injected
npx -y opencode-ai@1.19.5                        # interactive, from the repository root
npx -y opencode-ai@1.19.5 run "Continue the Next step in docs/operations/agent-handoff.md"
npx -y opencode-ai@1.19.5 -m openrouter/anthropic/claude-sonnet-5.5   # another model
```

| Model | Input / output per million tokens | Use |
| --- | --- | --- |
| `x-ai/grok-4.7` (default) | $2 / $6 | general build work |
| `anthropic/claude-sonnet-5.5` | $2 / $10 | closest to Claude Code behaviour |
| `moonshotai/kimi-k3.1-pro` | $0.24 / $8.40 | long-context reading |
| `z-ai/glm-5.3` (small model) | $0.07 / $1.40 | titles, summaries |

- The OpenRouter key has a $250 limit. Check remaining credit with `curl -s -H "Authorization: Bearer $OPENROUTER_API_KEY" https://openrouter.ai/api/v1/key`.
- Shell commands follow the repository's existing opencode permissions: they run without asking, except `git push`, `git reset --hard` and `wrangler deploy` (ask) and `rm -rf` and `vercel` (denied).
- Start every opencode session with `/continuity-read`, end it with `/continuity-handoff`, and run `/verify` before asking to push.
- `iw-spine` MCP connects only when `DESCOPE_HOST_KEY_OPENCODE` is set (registry template `DESCOPE_HOST_KEY_<HOST>`). Without it opencode runs without Spine MCP.
- Cursor: the repository already ships `.cursor/mcp.json`, `.cursorrules` and the Cloud Agent environment. To run Cursor on Grok, add the OpenRouter key and the base URL `https://openrouter.ai/api/v1` in Cursor's model settings, then add the model `x-ai/grok-4.7`.

## Open owner decisions

- Platform frontend: `apps/platform` (recommended) or the Lovable TanStack frontend.
- MCP OAuth: PR #847 uses Clerk, which conflicts with One Auth on Neon. `iw-spine` host keys are Descope-issued, which conflicts with "No Descope".
- Replacement for `apps/vercel-connect` and `apps/vercel-gateway` before Vercel is retired.
- The Infisical access token saved on the cloud environment has expired; renew it so agents can read `iw-providers`.
- Bearer API callers with a member profile can still reach Platform APIs (`resolveBearerCredential`). Decide whether Platform APIs are owner/admin only as well.
