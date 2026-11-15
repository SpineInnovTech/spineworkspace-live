# ADR-2026-10-08-03 — Cloudflare-native CI/CD and observability substrate

**Class:** ARCHITECTURE DECISION
**Status:** ACCEPTED (founder decision, 2026-10-08); workspace repository CI wiring retired 2026-10-09, live cutover unverified
**Supersedes:** CircleCI as the primary CI/CD dependency; Datadog as the default observability provider
**Preserves:** Spine-governed release policy, governed audit evidence, and the Capability-First execution boundary

---

## Decision

Cloudflare is the primary infrastructure, CI/CD, and observability substrate for SpineWorkspace and Spine InnovLabs repositories. Spine remains the governing product runtime for business context, capabilities, execution, and continuity. External systems (Datadog, Grafana, customer observability) connect only where they provide necessary capabilities, through optional export paths.

> Cloudflare operates the infrastructure. Spine governs business context, capabilities, execution, and continuity. External systems connect only where they provide necessary capabilities.

This extends — not replaces — `CLOUDFLARE_SUBSTRATE_AND_SPINE_RUNTIME.md`.

## 1. CI/CD — Workers Builds is the default

| Surface | Mechanism | Policy |
| --- | --- | --- |
| `SpineInnovLabs/spinemarketing` | Workers Builds, repo root, production branch `main`, deploy `npx wrangler deploy --env prod`, output `out/` via Worker Assets | Automatic after release checks; keep Worker Assets hosting (Pages is a future simplification, not a migration) |
| `SpineInnovLabs/spineworkspace-live` | Workers Builds **per service**, path-filtered, service-scoped build commands | CI + previews automatic; **production promotion stays manual and governed** |

**Non-negotiable preserved rules:**
- The release orchestrator remains canonical for production: `pnpm run release:deploy -- --environment prod --service gateway --confirm-production` with test-release evidence.
- Protected production Workers build and upload **versions without activation** (`wrangler versions upload`); promotion is a separate authorized operation.
- The 20-minute Workers Builds timeout forbids full-repository builds: dependency-aware, service-scoped builds only.
- The CircleCI deployment policy (no publishing on push; manual, parameterized production with confirmation + evidence) is preserved in spirit by the Workers Builds configuration; native builds, deployments, and rollback recovery remain required live evidence. On 2026-10-09 the user explicitly instructed immediate removal of CircleCI bindings for `spineworkspace-live`, superseding the earlier wait condition for this repository only.
- Marketing: replace the CircleCI-specific checker, configure Sanity build-time credentials in Cloudflare, keep production smoke verification and a rollback procedure.

## 2. Observability — Cloudflare default, Spine evidence separate

| Capability | Provider |
| --- | --- |
| Workers application logs | Cloudflare Workers Logs |
| Distributed tracing | Workers Traces + W3C Trace Context |
| Exceptions and recurring failures | Workers Issues |
| Dashboards and alerts | Cloudflare Observability |
| Custom tenant/capability metrics | Workers Analytics Engine (3-month retention) |
| AI inference performance/cost | Cloudflare AI Gateway |
| Long-term diagnostics | R2 archive (explicitly designed; Workers Logs/Traces retain 7 days natively) |
| External/customer observability | Optional OTLP export; customer systems keep their own tools — Spine exposes tenant-authorized health/execution views through the Workbench |
| **Business authorization and audit evidence** | **Spine Fabric and Runtime — never infrastructure logs** |

A sampled Worker trace cannot prove that a business action was approved, executed, reconciled, or promoted. Governed audit evidence stays in Spine.

## 3. Telemetry service — stopgap secured, retirement sequenced

`services/telemetry` (raw D1 tail-log store + `/api/logs` reader) was found with an unauthenticated reader against the shared spine-cache D1. Immediately secured: fail-closed service-secret gate, `workers_dev = false`. Retirement path: confirm native Cloudflare log querying + retention/export requirements, then retire the raw store and reader; any tenant-facing observability is an authenticated, tenant-scoped Spine projection.

## 4. MCP — one logical entry, no compulsory runtime hops

- Internal Cloudflare operations use typed adapters, service bindings, and direct APIs. No mandatory MCP hop.
- The Spine MCP estate remains **discoverable** through the single logical entry; it must not become ~88 compulsory runtime dependencies.
- Workbench rendering resolves authorized capabilities once and hydrates role projections from a bounded context bundle.
- Observability emits diagnostics **asynchronously** — UI rendering never awaits an observability API.

## 5. Performance priorities (sequenced after the substrate work)

P0: remove synchronous MCP/telemetry hops from the request path; resolve identity/tenant/policy/projections with minimal repeated lookups; eliminate redundant context fetching. P1: service bindings for internal Worker communication; cache safe projection metadata; asynchronous metrics/telemetry ingestion. P2: Core Web Vitals monitoring via Cloudflare Web Analytics + Worker tracing baselines (p50/p95) before attributing improvements.

## Implementation sequence

1. Enable Cloudflare logs, traces, Issues, and alerts across production Workers; normalize trace IDs and tenant-safe correlation metadata.
2. Replace Datadog release validation with a Cloudflare-native release-evidence and health-check workflow; **test protected promotion and a real rollback before removing Datadog credentials**.
3. Connect `spinemarketing` to Workers Builds; validate a non-production build; cut over from CircleCI.
4. Move `spineworkspace-live` service builds to Workers Builds with path filters; workspace repository wiring is retired under the 2026-10-09 instruction; complete remote disconnect and prove native builds, deployments, and rollback recovery. Marketing retirement remains separately conditional.
5. Consolidate observability adapters; retire the raw telemetry store after retention/security confirmation.
6. Profile Gateway/One Access/context-assembly/route hydration; remove confirmed redundant operations; expose tenant-scoped observability through Spine.

## Consequences

- Removes the org's reliance on CircleCI credits (the current CI outage cause) without weakening release policy.
- Datadog removal is conditional on replacement validation — no credential deletion before a proven rollback drill.
- The telemetry D1 log store is a stopgap; its retirement must not remove the only log retention before the R2 archive exists.
- No DNS, application-hosting, or connector changes; Cloudflare sits behind Spine's existing infrastructure ports.