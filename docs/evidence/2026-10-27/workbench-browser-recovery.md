# Workbench browser recovery

Date: 2026-10-27. Baseline: c6a5b0f6ca81c69ca9d1b16191786c29bb98861d. Status: Proven locally; no deployment.

Repair three confirmed browser boundaries: optional business alignment no longer crashes Work modes; malformed present KPI alignment is rejected while the authorized Work payload remains available; local requests to the binding-only Gateway hostname use the configured HTTP origin and fail with 503 when unavailable. The service binding remains preferred. No business values are fabricated.

The profile menu no longer toggles twice on pointer input. A real Chromium rerun exposed a second problem: the server-rendered trigger accepted clicks before hydration, so pointerdown was lost. The trigger is now disabled until interactive. The original browser assertion passes without a new sleep or weakened assertion.

## Verification

- Node 22.19.0, pnpm 10.4.1; DATABASE_URL unset. 130 focused tests across six files passed; the 12 menu tests passed again after the hydration repair. Web TypeScript and all 31 architecture checks passed.
- Three existing nested Playwright scenarios passed serially: profile click, rapid cross-domain switching, and aliases. Exact nested configuration imported through an external adapter selecting installed Chromium because browser download is blocked. Fresh owned local servers; mock Gateway/QA session, not live authentication.
- An earlier rerun passed two navigation cases and failed the profile case. The diagnosis and final rerun are both retained in /workspace/artifacts/release-consolidation/browser-recovery-playwright*.log and profile-debug.log. The first isolated menu rerun caught a missing useEffect import; corrected before final tests/types.
- Regression tests cover absent/null/malformed alignment, REST/RPC degradation, Request body/headers, binding priority, unavailable identity, full pointer sequence, Enter/Space and Escape focus restoration.

## Limits and rollout

This does not clear the prior 82-case diagnostic run (54 passed/28 failed), prove all responsive layouts, fix stale onboarding fixtures, or establish real provider outcomes. Existing local onboarding-hydrate 404 and development-server aborted-request logs remain separate diagnostics. Other release blockers are tracked in release-readiness-after-consolidation.md.

Promote only after fresh TEST journey acceptance. Source revert is sufficient for rollback; no schema/data changes. Trace: SPINE-UI → SPINE-PROJ → SPINE-AUTH.
