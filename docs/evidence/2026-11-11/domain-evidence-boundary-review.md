# Domain evidence containment — local review and repair

Source is included in the local consolidation candidate. No provider, production or remote CI action was performed.

## Concrete behavior repaired

- Retired Twin aliases cannot reach the old tenant/user runtime, including user-prefixed, encoded, state, config, proactive and memories paths. Ordinary non-Twin agent dispatch remains tested.
- A new Gateway boundary reads current active tenant, workspace and actor membership directly from D1. Missing authority fails503, missing membership or malformed policy fails403. An explicit domain-role policy blocks legacy business readers that cannot enforce that policy with409 `domain_evidence_not_supported`.
- Generic business targets covered: SPINE, KNOWLEDGE, PIPELINE, BFF, INTELLIGENCE, AGENT_RUNTIME and HUB_CONTROLLER. Existing retained configuration/administration handlers remain separate.
- Earlier context-graph, pipeline/entities and spine/continuity-runs handlers use the same boundary.
- Central Context Fetch covers direct HTTP, Canvas RPC and the human Twin proposal context call. A caller-selected view/entity or active Finance hint cannot authorize an unrelated Sales record.
- Projection entity360, morning-context and inbox shortcuts use the same check for HTTP and Canvas RPC. Their existing error-response handling is preserved. Adaptive compose/department/profile routes retain their real resolved-profile behavior.
- The only generic explicit-policy exceptions are exact GET canonical kpis/signals/work routes. The domain gate validates the selectors actually consumed by those owners, including contradiction, unauthorized domain and `mine=true` refusal.
- A second current membership/policy check before forwarding the owner response catches policy installation/revocation during owner I/O. It does not consume or clone the body. On denial, cancellation is not awaited, so an uncooperative stream cannot hold the denial open.

## Local verification

- Final combined Gateway suite:1,613 passed,5 skipped,11 todo,141 passing files. Evidence: `work/local-cleanup-final-gateway.log`.
- Three additional final reader-failure regressions preserve controlled JSON errors. Updated Canvas seam cohort:9/9. Evidence: `work/domain-boundary-canvas-errors.log`. The final combined run includes those three regressions.
- Gateway TypeScript check passes on final source: `work/domain-boundary-gateway-types-final.log`.
- All ten narrow boundary/context/Canvas/forwarding source/test files pass ESLint. Direct lint of the large shared index and old gateway.test fixture has67 existing issues, identical to HEAD by rule/message identity (28+39, zero new); those files were not broadly reformatted or rewritten.
- Real SQLite tests cover active/revoked/deleted authority, malformed policy, missing DB/workspace, unauthorized selectors, legacy-to-explicit policy installation during owner I/O, canonical domain revocation during I/O, and caller-selected Context Fetch evidence. Mounted worker tests prove no downstream dispatch on denial and unchanged legacy POST body forwarding. Canvas tests exercise the real central handler and real SQLite membership; identity/provider boundaries remain fixtures.

## Deliberate residual limits

- This is containment, not authoritative domain tagging of every canonical entity. Unsupported aggregate/context shortcuts are unavailable under explicit domain policy until their real owners support record-level domain narrowing.
- Legacy members with no explicit domain-role policy retain legacy behavior, with current membership/workspace checks at these boundaries.
- Private machine Context Fetch has only a configured tenant/service principal and no current workspace membership. It now returns503; no synthetic workspace or M2M authority was fabricated. A proper scoped machine authority contract is separate work.
- Revalidation occurs before forwarding the response. It is not continuous revocation throughout a long-running SSE/model stream.
- No live connection, hosted schema migration, owner deployment or production authentication proof is implied by local tests.

## Independent Twin review

The sibling agent's private DB-derived domain context, trusted transport, exact stored v2 proposal context binding, restricted entity/signals refusal and disabled workspace-wide memory close the reviewed cross-lens read/replay path. No additional concrete cross-context bypass was found in the reviewed retained owner. Public proposal DTOs remain unchanged, and proposal generation still grants no execution authority.
