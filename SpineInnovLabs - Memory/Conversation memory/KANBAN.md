# SpineInnovLabs continuity Kanban — 2026-10-08 (post-024 apply, pre-deploy)

## Now

- **`dev` at `93ddcc50f`** — PRs #374–#378 merged. `main`/`staging` at `891254f75`.
- Migration `024` **applied to `spineworkspace-spine-test`** (window 13:57:25Z–14:01:15Z / 19:27–19:31 IST; earlier "~19:20 UTC" stamp corrected per review). Backup-first; verified.
- Schema-compatibility fixes landed on the working tree (pending commit/PR): AuthorityResolver never auto-provisions membership (deny-by-default; was INSERTing from the request pair and omitting NOT NULL `name`), tenants invitations derive a display name instead of writing NULL, twin-handoff reads only existing columns and now denies disabled/no-member principals and fails closed on D1 errors (the old catch silently skipped the disabled check). Regression tests: gateway 50/50, tenants 6/6.
- Local CI-gate substitution green. CircleCI out of credits. T1–T3 **NO-GO**. Cloudflare prod **not** deployed.
- MCP estate check (user request): new user-level servers — github, HubSpot, Neon, Perplexity, supermemory, GitKraken live; Sanity needsAuth (later removed); iw-mcppool-http failed (localhost daemon `127.0.0.1:3456` not running — registry records it as local-only); notebooks/visualization/data-agent-kit (GCP extension) failed; registry coverage gaps: gitkraken/gitlens, kilo, visualization, notebooks, data-agent-kit not in `mcp-global.json`. `.kilo/` gitignored (PR #378). Canonical gateway `mcp.spineworkspace.com` responds 401 unauthenticated (correct fail-closed). Cloudflare MCP plugin was removed from the session mid-day.

## Next

- Land the schema-compat fixes (this tree), then deploy TEST Gateway (embeds tenants), Store, and app builds.
- Restore Descope management health on TEST → T1 → T2 → T3.
- Before any prod migration: same `PRAGMA` audit on `spineworkspace-spine-cache`. Never run `wrangler d1 migrations apply` on TEST (no ledger exists; manual path established).
- Rotate the Neon credential that was pasted into chat (password exposed); store the replacement via Infisical `iw-providers`, not chat.

## Waiting

- CircleCI credits; Descope management reachability; TEST Worker deploy gate (manual, parameterized).