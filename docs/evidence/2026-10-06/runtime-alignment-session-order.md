# Session order (R3)

## Web (R3a)

- `IW_WORK_ENTRY_STRICT_ONBOARDING` — default strict only in production; dev/test allows workspace with session only
- `discover-onboarding.tsx` — discovery scheduled via `startTransition` (non-blocking paint)

## Gateway (R3b)

- `session-context.ts` — `buildSessionContext` + `lensProjectionFromCompiledConfig`
- Integrations route invokes session context after auth (host adapter + effective config slice)
- `ingest-flow-order.test.ts` — host-report before Nango client in integrations router

## F2 narrow slice (R2)

- `compiled-slice.ts` — Descope project id + gateway URL from bundle
- `resolveDescopeProjectIdForRuntime` used in `descope-callback.ts` when authority compiled
