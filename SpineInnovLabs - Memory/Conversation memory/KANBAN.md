# SpineInnovLabs continuity Kanban — 2026-10-09 (08.6 stacked on #388)

## Now

- **PR #388** `feat/close-code-gaps-tool-parity-assembly` → `dev`: 08.3 Work-root + 08.8 config SHA receipt. **Do not merge** until founder review.
- **PR #389** `feat/08-6-work-context-ranker` → `feat/close-code-gaps-tool-parity-assembly` (stacked on #388 head `e693d9df2`). 08.6 Full Context Ranker. Do not retarget to `dev` until #388 merges.
- Remaining uncommitted elsewhere (stash `wip-unrelated-29-tool-adr-envelope`): 29-tool / ContinuityEnvelope / ADR-2026-10-09-01..03 / 08.1·08.9 caller wiring. Not in #388 or 08.6.

## Next

1. Founder review of https://github.com/SpineInnovLabs/spineworkspace-live/pull/388 — NO-GO merge/deploy until accepted.
2. Founder review of https://github.com/SpineInnovLabs/spineworkspace-live/pull/389. When #388 merges, rebase 08.6 onto `dev` and retarget to `dev`.
3. 08.10 Invalidation Bus (separate branch after 08.6).
4. 08.12 Dashboard.
5. G-26 Compiled-as-default (independent workstream).
6. MCP 19→29 npm republish when instructed.

## Waiting

- Founder PR review. Deploy-policy decision. Descope management reachability. Neon credential rotation (treat as exposed). T1–T3 remain NO-GO.
