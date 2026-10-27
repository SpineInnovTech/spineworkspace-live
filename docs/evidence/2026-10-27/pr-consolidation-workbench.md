# Workbench PR reconciliation and release boundary

Date: 2026-10-27. PR #665 reconciled with dev ca60cfcea16e7e77c81109262e5b4435b75ec676.

The old recovery branch had 115 conflicts and predated the current all-domain marketing, automatic onboarding, initial-data flow and projection authority checks. This normal merge preserves both histories. Current dev wins superseded route/auth/onboarding/marketing/deployment changes. The useful recovery is adapted independently; the obsolete bulk renderer ownership migration is not reinstated.

## Retained recovery

- Authorized projection normalization, named KPI binding and selected-context forwarding through both providers. No business metric is inferred from tile position or unrelated record counts.
- Principal/tenant/workspace/view-scoped local drafts and URL-selected entities; persisted reconciled overlays cannot replace fresh source state.
- Canvas callback APIs, local document editing, scoped persistence, authenticated SSE, noninitial invalidation and honest unavailable actions. Same-scope refresh preserves local drafts/layout while updating source facts and removing revoked nodes.
- Nine operational renderer implementations and paired compatibility exports. Restored links use the retained /workspace routes. Missing source collections/measurements remain unknown, including the recovered Account Success counters.
- Explicit generated component exports: 161 selectable imports verified by independent static review. Preserve the current domain registry, aliases, route matrix and all 77 Canvas templates.
- Remove six hardcoded Work execution lists that bypassed authorized projection loading. Their routes now use the same loader and denied/unavailable states as other Work views.

## Validation and limits

Pinned Node22.19.0 and pnpm10.4.1. Focused tests cover hydration, KPI identity, draft isolation, selection, Canvas editing, stream invalidation, route authority, canonical domain views and automatic onboarding. Exact final counts and typecheck results are recorded in the commit proof. Strict architecture: all31 rules passed. Source review confirms current authorization guards, auth, marketing and routing survive.

Browser validation imports tests/playwright/playwright.config.ts through an external local adapter, uses its unchanged five suites (82 tests), one worker, fresh owned local mock/governed servers, and /usr/bin/chromium. The pinned browser download returned environment HTTP403 Domain forbidden. No assertions are weakened; the adapter only supplies browser executable/cwd/output paths and disables server reuse.

The browser gate is NOT green. Initial failures include stale setup that POSTs completed:true before authenticating; the current state endpoint requires verified membership and refuses browser-asserted completion. The governed fixture also reaches an onboarding access-denied state. These are preserved for the release-harness repair, not converted into production success. Local provider substitution in the governed harness does not establish Salesforce execution/readback. Browser execution started before final source refinements, so it is diagnostic, not immutable-release certification.

Logs and snapshots: /workspace/artifacts/release-consolidation/pr665-*.log and playwright-results/. Independent review artifacts remain alongside them. No deployment, live database write, migration107, credential change or provider action occurs in this reconciliation.

## Disposition and rollback

Current all-domain SaaS entry and brand/header/footer changes remain. Old public screenshot/release claims are historical evidence, not acceptance for this merge. The separate Schema AI TEST KV draft remains in its named stash; it is not lost or silently incorporated. Revert the merged PR through a reviewed follow-up if needed; no published history is rewritten. Product release remains blocked by the findings in release-readiness-after-consolidation.md.
