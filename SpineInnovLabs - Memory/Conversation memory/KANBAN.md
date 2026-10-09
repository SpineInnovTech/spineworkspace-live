# SpineInnovLabs continuity Kanban — 2026-10-09 (08.12 stacked on #390)

## Now

- **PR #388** `feat/close-code-gaps-tool-parity-assembly` → `dev`: 08.3 Work-root + 08.8 config SHA receipt. **Do not merge** until founder review.
- **PR #389** `feat/08-6-work-context-ranker` → #388 branch. 08.6 Full Context Ranker. Do not retarget to `dev` until #388 merges.
- **PR #390** `feat/08-10-context-invalidation-bus` → #389 branch. 08.10 Invalidation Bus. Do not retarget until #389 merges.
- **Branch** `feat/08-12-context-dashboard` → stacked on `feat/08-10-context-invalidation-bus`. 08.12 Context Dashboard (code+local proof).
- Remaining stash `wip-unrelated-29-tool-adr-envelope`: 29-tool / ContinuityEnvelope / ADR-2026-10-09-01..03. Not in these PRs.

## Next

1. Founder review of https://github.com/SpineInnovLabs/spineworkspace-live/pull/388 — NO-GO merge/deploy until accepted.
2. Founder review of https://github.com/SpineInnovLabs/spineworkspace-live/pull/389.
3. Founder review of https://github.com/SpineInnovLabs/spineworkspace-live/pull/390.
4. Founder review of the 08.12 stacked PR. After #388 merges: rebase remaining stack onto `dev`.
5. G-26 Compiled-as-default (independent). MCP 19→29 npm republish when instructed.

## Waiting

- Founder PR review. Deploy-policy decision. Descope management reachability. Neon credential rotation (treat as exposed). T1–T3 remain NO-GO.
