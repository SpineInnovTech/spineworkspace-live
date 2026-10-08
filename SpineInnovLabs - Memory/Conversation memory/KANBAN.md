# SpineInnovLabs continuity Kanban — 2026-10-08 (consolidated architecture)

## Now

- **`dev` at `f688a83dc`** — PRs #374–#385 merged. `main`/`staging` at `891254f75`.
- **ADR-2026-10-08-04 = the consolidated end-to-end architecture**: One Entry → One Access → Host Activation → Shared Workspace → Human and AI Work → Governed Execution → Verified Outcomes → Spine Fabric → Continuous Context. Six connected flows (not six systems); three distinct state-update paths (operational truth / cognitive interpretation / execution outcomes); participant-ownership table; **ten frozen invariants**. Six pre-ADR-04 flow diagrams preserved at `docs/canonical/adr/assets/adr-04-flow-*.png` as lineage (their Coworker/Twin Workbench node names pre-date canon §3; none shows the entry pair — the 07-redraw delta).
- **npm parity verified in source**: `iw-spine-network@1.0.0` declares **19 of 29** ratified tools — the 10 later ADR-2026-09-27 reads are absent from the npm client. Republish required.
- **Gateway TEST deploy blocked on a policy decision**: the orchestrator blocks on the remaining wrangler warning set — `BFF` (workflow-test) and `MCP_POOL` (mcp-pool-test) are deliberately absent (not provisioned). `CONNECTOR_SYNC` is restored (its target is live). Deploy needs either worker provisioning or explicit `--allow-wrangler-warnings` approval.
- Telemetry: source fail-closed + runtime exposure closed live. Migration `024` applied to TEST D1. Schema-compat + resolver deny-by-default landed. T1–T3 **NO-GO**. Cloudflare prod **not** deployed.

## Next

1. **Deploy decision**: provision `workflow-test`/`mcp-pool-test` workers, or approve `--allow-wrangler-warnings` for the documented deliberate-absence set — then TEST Gateway deploy.
2. TEST Store + affected app deploys (Store/telemetry are not named orchestrator services — direct deploy decision needed).
3. Descope health → T1 → T2 → T3.
4. Operator: Workers Builds dashboard connection (ADR-03, spinemarketing first).
5. `iw-spine-network` republish (29 tools, current naming); `iw-continuity-bridge` publication after Bridge certification.
6. Prod `PRAGMA` audit before any prod migration. Never `wrangler d1 migrations apply` on TEST.

## Waiting

- Deploy-policy decision (provision vs. allow-warnings). Descope management reachability. Neon credential rotation (pasted in chat — treat as exposed; replacement into Infisical).