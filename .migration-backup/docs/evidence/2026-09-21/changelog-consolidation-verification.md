# Changelog consolidation verification — 2026-09-21

## Scope

Static repository verification for the implementation-history entries consolidated into
`docs/CHANGELOG.md` by PR #200. This artifact records what the repository proves and
what remains unproven. It does not claim live deployment or runtime verification.

## Verification summary

| Implementation lineage | Verified repository evidence | Boundary / correction |
| --- | --- | --- |
| PR #167 — Wave-1 business-context/schema-spine wiring | `MappingResolver`, KPI ingestion/read path, Work promotion, `093_kpi_signal_links_idempotency.sql`, objective/goal resolver, handoff outcome route are present on `main`. | `resolveObjectiveChain` resolves Objective and Goal context plus KPI presence; it does not traverse Mission or prove a connected Mission → Objective → Goal → KPI chain. |
| PR #176 — Descope MCP package | `packages/descope-mcp/` and HTTP/stdin transport code are present. | Live Descope inbound-app execution was not re-run for this audit. |
| PR #177 — semantic capability authority | `capability-registry.json`, semantic profiles, model-routing config, projection generator and validator are present. | Counts are repository/config facts; provider/runtime behavior was not re-exercised. |
| PR #181 — MCP proxy / tooling | Proxy route generation, MCP env bootstrap, Perplexity resync script and canonical docs are present. | `mcp:proxy:*` is hot operational telemetry after a server route reaches proxy handling; authentication failures and unknown `server-id` early returns are not covered by this stream. `pplx-web-resync.mjs` can mark a connection inactive after parsed-cookie/probe failures, but earlier missing/unreadable/empty session failures can exit before prior connection state is updated. |
| PR #182 — Hermes Twin runtime configuration | ADR-2026-09-19-01 and `ConfigurationAgent` are present. | Production Twin traffic cutover is not proven. |
| PR #185 — Dialog/Sheet accessibility | Explicit close-button accessible names and focus treatment are present in `packages/ui`. | No fresh screen-reader/axe run was performed for this audit. |
| PR #190 — host binding continuity | Account-aware dedup helpers/tests plus `binding_key`, `known_aliases`, and `connected_hosts` registry fields are present. | Interim `discover-host-mcps.mjs` / `host-discovery.json` artifacts were superseded by the later continuity graph. |
| PR #191 — Continuity Resource Graph | Canon doc 24, `discover-host-estate.mjs`, `continuity-graph.json`, `projectHostObject`, and D1 migration `018_tenant_fabric_objects.sql` are present. | The canon describes a full-estate target, but the current scanner implements only a subset of accepted fabric object types. It does not yet prove exhaustive discovery of Work, automation, tool, prompt, artifact, or knowledge resources. |
| PR #193 — Customer Zero path / account observations | Canon doc 25 and host account extraction logic are present. Claude Code uses a hashed user id and GitHub CLI reads configured users. | Codex currently emits `mode:<auth_mode>` from `~/.codex/auth.json`; that is an authentication-mode observation, not an account identity, and must not be treated as safe account-level dedup evidence. |
| PR #196 — One Auth host credentials / declarative adapters | Gateway Descope access-key exchange, host adapter registry, Customer Zero boundary resolvers, env-configurable issuer/audience, and env-based MCP paths are present. | Distinct direct Descope keys are configured for some hosts (for example Claude Code, Cursor, OpenCode, Devin). Claude Desktop, Windsurf, and Codex use the local mcppool broker; Zed is marked provisioned with gateway binding pending; shared/file/CLI roots do not have per-host gateway credentials. This is a partial rollout, not universal distinct-host credential coverage. |

## Evidence discipline

PR numbers and merge SHAs are lineage, not repository evidence artifacts. The canonical
changelog should cite this file (or a more specific `docs/evidence/YYYY-MM-DD/*`
artifact) for the static verification above and keep runtime/deployment claims bounded
to what was actually exercised.
