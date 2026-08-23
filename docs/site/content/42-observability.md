# Observability

## Events (14A)

`AdaptiveSpineChangeDetected`, `ConnectorCategoryResolved`, `ProviderSchemaDiscovered`, `ExtensionBundleResolved`, `CanonicalMappingVersionActivated`, `AvailabilityGraphChanged`, `SignalCoverageChanged`, `MetricCoverageChanged`, `CapabilityAvailabilityChanged`, `ProjectionCompileRequested`, `ProjectionCompiled`, `ActiveContextRehydrated`, `WorkbenchRehydrated`, `AdaptiveSpineDegraded`.

## Metrics

Category/discovery/mapping duration, mapping coverage & unmapped-field count, hydration progress & rejection rate, availability graph changes, signal/metric coverage, effective score weights, capability route availability, cache invalidation & projection compilation latency, retrieval-index freshness, stale-source exposure, policy-filtered fields/actions, rehydration errors & partial-state duration.

## Instrumentation

- `packages/adapters` (Neon/R2/Redis/AI Gateway)
- `services/*/wrangler.toml` bindings
- `scripts/verify-continuity-proofs.mjs` + `scripts/check-architecture-boundaries.mjs --strict`
