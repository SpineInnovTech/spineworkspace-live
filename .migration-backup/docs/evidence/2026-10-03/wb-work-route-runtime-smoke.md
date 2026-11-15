# WB-WORK / WB-ACCOUNT runtime route smoke — 2026-10-03

Environment: local Next.js dev server (`http://localhost:3000`, started via
`.cursor/cloud-agent-web-dev.sh`) + repo mock gateway (`.cursor/mock-gateway.mjs`,
`http://127.0.0.1:8786`, contract-replicating test tooling). No production
systems, credentials, or customer data were involved. All identifiers below are
demo/test values (`tenant-demo`, `acme-corp`).

## Sequence

1. Minted `iw_onboarding` cookie via `POST /api/onboarding/state`
   (tenant `tenant-demo`, role `sales-lead`, department `sales`).
2. `GET /workspace/work/tickets` (cookie, localhost host):
   - First run, against the stale mock gateway whose profile/compose identities
     drifted (`tenant-demo` vs `iw-customer-zero`): rendered "Access denied" —
     "The composed projection does not match the resolved server authority."
     This is a runtime execution of the loader's fail-closed `authorityMatches`
     check. Artifact: `wb-work-forbidden-authority-mismatch.html`.
   - After the mock gateway contract fix and restart: HTTP 200, ready render —
     "Tickets" view title, "Support tickets" description, authorized seed
     entity, governed continuity memory; no denial states.
     Artifact: `wb-work-ready-tickets.html`.
3. `GET /workspace/accounts/acme-corp` (cookie): HTTP 200, ready render of the
   "Account 360 workbench" region with the workbench context header.
   Artifact: `wb-account-ready-deep-link.html`.
4. `GET /workspace/work/tickets` without a cookie: HTTP 200 — expected in
   preview mode; `proxy.ts` Phase B gates are skipped when
   `NEXT_PUBLIC_DESCOPE_PROJECT_ID` is unset (documented preview behavior).
5. `GET /workspace/work/sales/tickets` (qualified mismatch probe): the mock
   gateway echoes the projection hint, so the qualified-path mismatch cannot
   fire against it; rendered "Degraded projection" (ready compose, degraded
   view state) — a mock fidelity limitation, not a product defect.

## Mock gateway contract fixes (repo tooling)

The running mock predated the current source and emitted envelopes violating
the frozen runtime contract (`apps/web/lib/projection-runtime-contract.ts`):

- seed/live entities lacked `metadata`, `tenant_id`, `created_at`,
  `updated_at` (and live entities used `type` instead of `entity_type`);
- memory records used legacy `summary`/`observedAt` instead of the contract
  `memory_type`/`content`/`timestamp`.

Fixed in `.cursor/mock-gateway.mjs` and restarted. The mock now emits
contract-valid, authority-matched envelopes, so the runtime parse and
authority gates pass and the ready path renders.

## Conclusion

WB-WORK and WB-ACCOUNT route lifecycles executed at runtime through the real
Next.js server + gateway HTTP transport: profile fetch → compose → contract
parse → authority match → authorized render; the authority-mismatch forbidden
path rendered "Access denied" fail-closed. Live Spine rows through a bound
Hyperdrive reader remain pending (the mock gateway is the data source).

Rendered-HTML copies of the three runtime states are preserved under
`/opt/cursor/artifacts/` (not committed): `wb-work-forbidden-authority-mismatch.html`,
`wb-work-ready-tickets.html`, `wb-account-ready-deep-link.html`.