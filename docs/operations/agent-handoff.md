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
3. **Onboarding is a Platform capability; `apps/web` holds its default screens** and is the only first-party app that starts with onboarding (`apps/web/proxy.ts` gate). A customer who uses only an AI host or their own frontend onboards through the Platform-hosted pages (ADR-2026-11-26-01).
4. **The Platform console (`apps/platform`) is for organization founders (owners) and admins only, and opens without onboarding.** A browser session exists only for a verified owner or admin (`apps/platform/lib/server/session.ts`); `/onboarding` redirects to the console home.
5. `apps/admin` is the Spine InnovTech operator control plane, with no sign-up.
5a. **The Workbench lives in `apps/web`; everything else lives in `apps/platform`** (ADR-2026-11-25-01, decision 8). The Workbench screen reference is Account Success (45 routes) in the Figma Make app; it is a reference, not a runtime. Route map: `docs/operations/account-success-workbench-route-map.md`.
6. Connections: ten lifecycle states (including `unverified`) and eight readiness dimensions from `packages/contracts/src/connection-state.ts`. The resolver is presentation-only (`authoritative: false`) and never a grant.
7. Composio is the default connection broker (ADR-2026-11-23-01). Nango stays frozen. Do not add another OAuth estate.
8. One connector catalog: Gateway `/api/v1/connectors/catalog` plus `packages/connectors`. Composio is a connection option on entries, not a catalog. AI hosts go in Connected AI Hosts, MCP servers in the MCP Marketplace, Spine-owned services in Platform Capabilities (ADR-2026-11-25-02).
9. Design system: `packages/design-system` is canonical (Atkinson Hyperlegible, Fraunces, IBM Plex Mono; primary `#0176D3`; 4px grid; compact density for the Platform console). It is published as the SpineWorkspace Design System artifact (https://claude.ai/artifact/5ma3bwBGZpX1xjjQJZ5gJD, private to the owner). The IBM Plex / `#0070f2` "v2 reference" is superseded. Follow its README: tones carry fixed meaning, data and timestamps in mono, an em dash for a value with no reading, never a made-up zero.
10. **One repository, `main` only.** `SpineInnovTech/spineworkspace-live` is final; other repositories are reference sources that are harvested, then archived. Every agent works on its own branch and lands through a pull request; `continuity/sessions` never merges (ADR-2026-11-26-01).
11. **Headless, host-agnostic.** AI hosts (Claude, ChatGPT, Cursor, Grok), builder tools (Lovable, Replit, v0 and Vercel, Figma Make) and first-party apps all use the same Gateway API, MCP door and One Auth OAuth. First-party apps get no private route. Approval is a Platform-hosted page any host can link to.
12. **Development, hosting and authority are separate** (ADR-2026-11-26-02). Any tool builds; Cloudflare hosts and deploys every first-party app and service; only the Platform holds authority. Tools never hold production Cloudflare credentials, never sign users in themselves, and keep no business database.
13. **Six applications in three planes:** Workbench, Marketing, Docs (experience); Platform, Admin (control); Monitor (observability). Monitor only observes; changes go through Admin.
14. **The Platform console is the live Lovable app** (`NirmalPrinceJ/archive-to-app-bridge-85`). **Do not deploy `apps/platform`**: it targets the same Worker and is frozen in the release plan and the deployment ownership registry.
15. **Every deploy carries markers:** commit, branch and build ID in `/health`, and the Cloudflare version tag and message `<service>@<commit> build <id>`.

## Done

- Connection State Resolver v1 (`packages/contracts/src/connection-state.ts`, 30 tests).
- ADR-2026-11-25-01 (five apps; Lovable or direct deployment).
- Platform console no longer starts with onboarding (`apps/platform/app/(shell)/onboarding/page.tsx` is a redirect).
- OpenRouter fallback runtime (`opencode.json`, this file).
- Slice 2, registry: the Platform connection registry shows each row's resolved lifecycle state and reason, the persisted registry record beside it, and the eight readiness checks with state, source and time (`apps/platform/lib/connection-state-presentation.ts`, `connection-registry.tsx`). The resolver accepts the six registry fields it reads (`ConnectionStateSubject`).

## Next: connector slice 2 — the Connector Marketplace

1. The Connector Marketplace lists every Connector and Plugin asset from the one catalog (Gateway
   `/api/v1/connectors/catalog` plus `packages/connectors`), each with its resolved state from
   `lib/connection-state-presentation.ts`. A catalog entry with no registry row is `not_connected`.
2. MCP servers stay in the MCP Marketplace. Do not create a second catalog.
3. The registry still returns no probe, sync or consent evidence, so most readiness checks show "Not reported".
   That is correct until slices 3 to 5 produce the evidence; do not fill the gap in the UI.

Later slices: 3 connectivity probe; 4 per-user authorization on Composio; 5 first sync; 6 onboarding Connect step in `apps/web`;
7 end-to-end run with one real business app and one AI host.

## Known baseline (pre-existing, not caused by this branch)

- `apps/platform/lib/platform-route-manifest.test.ts`: `/customer-success`, `/customer-success/accounts/[accountId]` and `/technical-operations` have page files but no manifest entry.
- `apps/platform/lib/catalog/provisioned-catalog.test.ts`: "matches the canonical registries it is generated from" fails.
- `apps/platform` typecheck: three errors in `components/shell/session-renewal.tsx` (`@spineworkspace/sdk/browser-session` not built).
- `scripts/validate/check-architecture-boundaries.mjs`: one R25 violation, `apps/web/components/workbench/workbench-client-wrapper.tsx` → `@spineworkspace/context-contracts`.
- CircleCI has no credits, so CI gates do not run. Vercel checks on pull requests are not evidence.

## Fallback runtime when Claude limits are reached

**First choice, tested 2026-11-27: keep the same Claude Code session and change only the provider.**
`plugins/iw-fallback/scripts/claude-on-openrouter --continue` (plugin `iw-fallback`) resumes the latest
session on OpenRouter with its full context (`docs/evidence/2026-11-27/claude-continuity-fallback.md`).
Its `StopFailure` hook shows that command, with the session ID, when Claude stops on the 5-hour or weekly
limit. The model is OpenRouter's coding router `openrouter/auto-code`, or `openrouter/free` while the
account has no credits (50 free requests a day until $10 of credits are bought). Founder decision
2026-11-27: model routing by default, not always Claude models, with the choice left to the user
(`IW_MODEL=<id>`, `IW_MODEL=ask`, `/model`). Every Claude Code tier is redirected, so a routed session
requests no Claude model unless the user picks one; plain `claude` stays native Claude. opencode, below, is the second
choice: it keeps the work through `/continuity-read`, but not the session.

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
